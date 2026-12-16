import { ShipmentStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { canTransitionStatus, isTerminalStatus } from "../../src/modules/shipments/shipmentStatus";
import {
  createShipmentSchema,
  updateShipmentStatusSchema,
} from "../../src/modules/shipments/shipments.validation";
import { buildCsvDocument, sanitizeCsvCell } from "../../src/utils/csv";
import {
  formatIstDate,
  formatIstTime,
  istDateEndUtc,
  istDateStartUtc,
} from "../../src/utils/istTime";
import { signAdminToken, verifyAdminToken } from "../../src/utils/jwt";
import { comparePassword, hashPassword } from "../../src/utils/password";
import { generateTrackingNumber } from "../../src/utils/trackingId";

describe("Tracking ID generation", () => {
  it("generates formatted uppercase IDs with sanitized prefixes and zero collisions across 1000 calls", () => {
    const generated = new Set<string>();
    const pattern = /^SM-\d{8}-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/;

    for (let i = 0; i < 1000; i += 1) {
      const id = generateTrackingNumber("sm!");
      expect(id).toMatch(pattern);
      generated.add(id);
    }

    expect(generated.size).toBe(1000);
  });
});

describe("Shipment validation schemas", () => {
  const validPayload = {
    senderName: "Aarav Sharma",
    senderPhone: "9876543210",
    senderAddress: "14 MG Road",
    senderCity: "Indore",
    senderState: "Madhya Pradesh",
    senderPincode: "452001",
    receiverName: "Priya Nair",
    receiverPhone: "9123456789",
    receiverAddress: "22 Bandra West",
    receiverCity: "Mumbai",
    receiverState: "Maharashtra",
    receiverPincode: "400050",
    origin: "Indore",
    destination: "Mumbai",
    shipmentType: "Express Air",
    parcelDescription: "Electronic Instruments",
    packageCount: 2,
    weight: 3.25,
  };

  it("accepts valid shipment payload and trims whitespace", () => {
    const res = createShipmentSchema.safeParse({
      ...validPayload,
      senderName: "  Aarav Sharma  ",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.senderName).toBe("Aarav Sharma");
    }
  });

  it("rejects identical origin and destination", () => {
    const res = createShipmentSchema.safeParse({
      ...validPayload,
      destination: "Indore",
    });
    expect(res.success).toBe(false);
  });

  it("rejects invalid Indian PIN codes and non-positive weight", () => {
    const badPin = createShipmentSchema.safeParse({
      ...validPayload,
      senderPincode: "01234",
    });
    expect(badPin.success).toBe(false);

    const badWeight = createShipmentSchema.safeParse({
      ...validPayload,
      weight: 0,
    });
    expect(badWeight.success).toBe(false);
  });

  it("requires correctionReason when isCorrection is enabled", () => {
    const res = updateShipmentStatusSchema.safeParse({
      status: ShipmentStatus.IN_TRANSIT,
      location: "Bhopal Hub",
      description: "Re-routed shipment.",
      isCorrection: true,
    });
    expect(res.success).toBe(false);
  });
});

describe("Shipment status transitions", () => {
  it("allows normal forward transitions and repeated hub transit updates", () => {
    expect(
      canTransitionStatus(ShipmentStatus.BOOKED, ShipmentStatus.PICKED_UP)
    ).toBe(true);
    expect(
      canTransitionStatus(ShipmentStatus.IN_TRANSIT, ShipmentStatus.IN_TRANSIT)
    ).toBe(true);
    expect(
      canTransitionStatus(
        ShipmentStatus.ARRIVED_AT_HUB,
        ShipmentStatus.ARRIVED_AT_HUB
      )
    ).toBe(true);
    expect(
      canTransitionStatus(
        ShipmentStatus.OUT_FOR_DELIVERY,
        ShipmentStatus.DELIVERY_FAILED
      )
    ).toBe(true);
  });

  it("treats DELIVERED, RETURNED, and CANCELLED as terminal statuses", () => {
    expect(isTerminalStatus(ShipmentStatus.DELIVERED)).toBe(true);
    expect(isTerminalStatus(ShipmentStatus.RETURNED)).toBe(true);
    expect(isTerminalStatus(ShipmentStatus.CANCELLED)).toBe(true);
    expect(isTerminalStatus(ShipmentStatus.IN_TRANSIT)).toBe(false);

    expect(
      canTransitionStatus(ShipmentStatus.DELIVERED, ShipmentStatus.IN_TRANSIT)
    ).toBe(false);
  });
});

describe("IST timezone utilities", () => {
  it("computes Asia/Kolkata start/end UTC boundaries accurately", () => {
    const start = istDateStartUtc("2026-12-16");
    const end = istDateEndUtc("2026-12-16");
    expect(start.toISOString()).toBe("2026-12-15T18:30:00.000Z");
    expect(end.toISOString()).toBe("2026-12-16T18:29:59.999Z");
    expect(formatIstDate(start)).toBe("2026-12-16");
    expect(formatIstTime(start)).toBe("00:00");
  });
});

describe("CSV escaping & formula injection protection", () => {
  it("neutralizes dangerous formula prefixes and handles quotes, commas, and newlines", () => {
    expect(sanitizeCsvCell("=CMD()")).toBe("'=CMD()");
    expect(sanitizeCsvCell("  +1+1")).toBe("'  +1+1");
    expect(sanitizeCsvCell('@SUM(A1), "test"')).toBe(
      `"'@SUM(A1), ""test"""`
    );
    expect(sanitizeCsvCell("Line1\nLine2")).toBe(`"Line1\nLine2"`);

    const doc = buildCsvDocument(["Tracking", "Name"], [
      ["TRK-1", "=1+1, Safe"],
    ]);
    // UTF-8 BOM prefix
    expect(doc[0]).toBe(0xef);
    expect(doc[1]).toBe(0xbb);
    expect(doc[2]).toBe(0xbf);
    expect(doc.subarray(3).toString("utf8")).toContain(
      `TRK-1,"'=1+1, Safe"\r\n`
    );
  });
});

describe("Authentication password and JWT helpers", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("StrongPass#2026");
    expect(hash).not.toBe("StrongPass#2026");
    expect(await comparePassword("StrongPass#2026", hash)).toBe(true);
    expect(await comparePassword("WrongPass", hash)).toBe(false);
  });

  it("signs and verifies JWT payload with tokenVersion", () => {
    process.env.JWT_SECRET =
      process.env.JWT_SECRET || "unit-test-secret-minimum-32-characters-long";
    const token = signAdminToken({
      sub: "admin_1",
      email: "admin@courier.local",
      tv: 3,
    });
    const decoded = verifyAdminToken(token);
    expect(decoded.sub).toBe("admin_1");
    expect(decoded.email).toBe("admin@courier.local");
    expect(decoded.tv).toBe(3);
  });
});
