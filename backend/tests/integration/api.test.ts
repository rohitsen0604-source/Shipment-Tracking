import jsQR from "jsqr";
import { PNG } from "pngjs";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../../src/app";
import { env } from "../../src/config/env";
import { disconnectPrisma, prisma } from "../../src/config/prisma";

const HAS_DB = Boolean(env.databaseUrl);
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@courier.local";
const ADMIN_PASSWORD =
  process.env.SEED_ADMIN_PASSWORD || "DevAdminPassword#2026";

const VALID_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

describe.skipIf(!HAS_DB)("Backend API integration suite", () => {
  const app = createApp();
  const createdShipmentIds: string[] = [];
  let adminCookie = "";
  let originalSettings: {
    companyName: string;
    tagline: string | null;
    trackingPrefix: string;
    customerTrackingUrl: string;
  } | null = null;

  const basePayload = {
    senderName: "Integration Sender",
    senderPhone: "9876543210",
    senderAddress: "100 Vijay Nagar",
    senderCity: "Indore",
    senderState: "Madhya Pradesh",
    senderPincode: "452010",
    receiverName: '=HYPERLINK("http://evil"), Receiver',
    receiverPhone: "9123456789",
    receiverAddress: "55 Andheri East",
    receiverCity: "Mumbai",
    receiverState: "Maharashtra",
    receiverPincode: "400069",
    origin: "Indore",
    destination: "Mumbai",
    shipmentType: "Express Air",
    parcelDescription: "Automated Test Parcel",
    packageCount: 1,
    weight: 2.5,
    internalNotes: "INTERNAL-DO-NOT-LEAK",
  };

  beforeAll(async () => {
    const loginRes = await request(app).post("/api/auth/login").send({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      rememberMe: false,
    });
    expect(loginRes.status).toBe(200);
    const setCookie = loginRes.headers["set-cookie"];
    const cookieArr = Array.isArray(setCookie)
      ? setCookie
      : setCookie
        ? [setCookie]
        : [];
    const found = cookieArr.find((c) => c.startsWith("admin_token="));
    expect(found).toBeTruthy();
    adminCookie = found!.split(";")[0];

    const settingsRes = await request(app)
      .get("/api/settings/company")
      .set("Cookie", adminCookie);
    if (settingsRes.status === 200) {
      originalSettings = settingsRes.body.data.settings;
    }
  });

  afterAll(async () => {
    if (createdShipmentIds.length > 0) {
      await prisma.shipment
        .deleteMany({ where: { id: { in: createdShipmentIds } } })
        .catch(() => undefined);
    }
    if (originalSettings) {
      await request(app)
        .delete("/api/settings/company/logo")
        .set("Cookie", adminCookie);
      await request(app)
        .patch("/api/settings/company")
        .set("Cookie", adminCookie)
        .send({
          companyName: originalSettings.companyName,
          tagline: originalSettings.tagline,
          trackingPrefix: originalSettings.trackingPrefix,
          customerTrackingUrl: originalSettings.customerTrackingUrl,
        });
    }
    await disconnectPrisma();
  });

  it("exposes health liveness/readiness and security headers without leaking secrets", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-request-id"]).toBeTruthy();
    expect(res.body.data.database).toBe("connected");
    expect(JSON.stringify(res.body)).not.toContain("postgresql://");

    const readyRes = await request(app).get("/api/health/ready");
    expect(readyRes.status).toBe(200);
    expect(readyRes.body.data.ready).toBe(true);
  });

  it("rejects malformed JSON cleanly with 400 INVALID_JSON", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{bad json");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_JSON");
  });

  it("rejects unauthenticated access across protected endpoints", async () => {
    const endpoints = [
      { method: "post" as const, path: "/api/shipments" },
      { method: "get" as const, path: "/api/shipments" },
      { method: "get" as const, path: "/api/reports/summary" },
      { method: "get" as const, path: "/api/reports/export" },
      { method: "get" as const, path: "/api/tracking-history/export" },
      { method: "get" as const, path: "/api/settings/company" },
      { method: "patch" as const, path: "/api/settings/company" },
      { method: "get" as const, path: "/api/cms" },
      { method: "patch" as const, path: "/api/cms/content" },
      { method: "post" as const, path: "/api/cms/services" },
      { method: "post" as const, path: "/api/cms/faqs" },
      { method: "get" as const, path: "/api/enquiries" },
      { method: "get" as const, path: "/api/auth/me" },
    ];

    for (const ep of endpoints) {
      const res = await request(app)[ep.method](ep.path);
      expect(res.status).toBe(401);
    }
  });

  it("creates shipments concurrently with unique tracking IDs and transactional BOOKED history", async () => {
    const responses = await Promise.all([
      request(app)
        .post("/api/shipments")
        .set("Cookie", adminCookie)
        .send(basePayload),
      request(app)
        .post("/api/shipments")
        .set("Cookie", adminCookie)
        .send(basePayload),
      request(app)
        .post("/api/shipments")
        .set("Cookie", adminCookie)
        .send(basePayload),
    ]);

    const trackingNumbers = new Set<string>();
    for (const res of responses) {
      expect(res.status).toBe(201);
      createdShipmentIds.push(res.body.data.id);
      trackingNumbers.add(res.body.data.trackingNumber);
      expect(res.body.data.currentStatus).toBe("BOOKED");
    }
    expect(trackingNumbers.size).toBe(3);

    // Public tracking returns safe fields only and hides private PII / internalNotes
    const firstTracking = Array.from(trackingNumbers)[0];
    const pubRes = await request(app).get(
      `/api/shipments/track/${encodeURIComponent(firstTracking)}`
    );
    expect(pubRes.status).toBe(200);
    expect(pubRes.body.data.currentStatus).toBe("BOOKED");
    expect(pubRes.body.data.trackingHistory).toHaveLength(1);
    expect(pubRes.body.data.internalNotes).toBeUndefined();
    expect(pubRes.body.data.senderPhone).toBeUndefined();
    expect(pubRes.body.data.receiverPhone).toBeUndefined();
    expect(pubRes.body.data.senderAddress).toBeUndefined();

    // Nonexistent tracking number returns 404
    const notFoundRes = await request(app).get(
      "/api/shipments/track/TRK-DOES-NOT-EXIST"
    );
    expect(notFoundRes.status).toBe(404);
  });

  it("updates shipment status transactionally, handles optimistic concurrency & decodes real QR + A4/4x6 PDF", async () => {
    const createRes = await request(app)
      .post("/api/shipments")
      .set("Cookie", adminCookie)
      .send(basePayload);
    expect(createRes.status).toBe(201);
    const id = createRes.body.data.id as string;
    const trackingNumber = createRes.body.data.trackingNumber as string;
    createdShipmentIds.push(id);

    // Move to PICKED_UP
    const step1 = await request(app)
      .patch(`/api/shipments/${id}/status`)
      .set("Cookie", adminCookie)
      .send({
        status: "PICKED_UP",
        location: "Indore Origin Hub",
        description: "Parcel picked up from sender.",
        expectedVersion: 1,
        idempotencyKey: `idem-${id}-1`,
      });
    expect(step1.status).toBe(200);
    expect(step1.body.data.shipment.version).toBe(2);

    // Duplicate idempotency key deduplicates cleanly without incrementing version
    const dupRes = await request(app)
      .patch(`/api/shipments/${id}/status`)
      .set("Cookie", adminCookie)
      .send({
        status: "IN_TRANSIT",
        location: "Bhopal Hub",
        description: "Duplicate key test.",
        expectedVersion: 2,
        idempotencyKey: `idem-${id}-1`,
      });
    expect(dupRes.status).toBe(200);
    expect(dupRes.body.data.deduplicated).toBe(true);
    expect(dupRes.body.data.shipment.version).toBe(2);

    // Stale version conflict rejected with 409
    const staleRes = await request(app)
      .patch(`/api/shipments/${id}/status`)
      .set("Cookie", adminCookie)
      .send({
        status: "IN_TRANSIT",
        location: "Bhopal Hub",
        description: "Stale version test.",
        expectedVersion: 1,
      });
    expect(staleRes.status).toBe(409);

    // Move to DELIVERED
    const step2 = await request(app)
      .patch(`/api/shipments/${id}/status`)
      .set("Cookie", adminCookie)
      .send({
        status: "DELIVERED",
        location: "Mumbai Andheri Branch",
        description: "Delivered to consignee.",
        internalRemarks: "INT-REMARK-SECRET",
        expectedVersion: 2,
      });
    expect(step2.status).toBe(200);
    expect(step2.body.data.shipment.deliveredAt).toBeTruthy();

    // Terminal protection rejects ordinary update without correctionReason
    const termRes = await request(app)
      .patch(`/api/shipments/${id}/status`)
      .set("Cookie", adminCookie)
      .send({
        status: "IN_TRANSIT",
        location: "Mumbai Hub",
        description: "Invalid revert.",
      });
    expect(termRes.status).toBe(409);

    // Verify receipt data + decode actual QR code PNG bytes via jsqr
    const receiptDataRes = await request(app)
      .get(`/api/shipments/${id}/receipt-data`)
      .set("Cookie", adminCookie);
    expect(receiptDataRes.status).toBe(200);
    expect(receiptDataRes.body.data.shipment.internalNotes).toBeUndefined();

    const qrBase64 = (receiptDataRes.body.data.qrDataUrl as string).replace(
      /^data:image\/png;base64,/,
      ""
    );
    const decodedPng = PNG.sync.read(Buffer.from(qrBase64, "base64"));
    const qrDecoded = jsQR(
      new Uint8ClampedArray(decodedPng.data),
      decodedPng.width,
      decodedPng.height
    );
    expect(qrDecoded?.data).toBe(receiptDataRes.body.data.trackingUrl);
    expect(qrDecoded?.data).toContain(`/track/${trackingNumber}`);

    // Download A4 and 4x6 PDF receipts
    for (const fmt of ["a4", "label"]) {
      const pdfRes = await request(app)
        .get(`/api/shipments/${id}/receipt?format=${fmt}`)
        .set("Cookie", adminCookie)
        .buffer(true)
        .parse((res, cb) => {
          const chunks: Buffer[] = [];
          res.on("data", (chunk: Buffer) => chunks.push(chunk));
          res.on("end", () => cb(null, Buffer.concat(chunks)));
        });
      expect(pdfRes.status).toBe(200);
      expect(pdfRes.headers["content-type"]).toContain("application/pdf");
      const buf = pdfRes.body as Buffer;
      expect(buf.subarray(0, 7).toString("ascii")).toMatch(/^%PDF-1\./);
      expect(buf.subarray(buf.length - 16).toString("ascii")).toContain(
        "%%EOF"
      );
    }
  }, 60000);

  it("auto-bootstraps website CMS and reflects admin CMS edits on public API", async () => {
    const publicInitial = await request(app).get("/api/public/cms");
    expect(publicInitial.status).toBe(200);
    expect(publicInitial.body.data.content.heroTitleAccent).toBeTruthy();
    expect(publicInitial.body.data.services.length).toBeGreaterThanOrEqual(4);
    expect(publicInitial.body.data.faqs.length).toBeGreaterThanOrEqual(4);

    const originalEyebrow = publicInitial.body.data.content
      .heroEyebrow as string;
    const patchedEyebrow = `CMS-TEST-${Date.now()}`;

    const patchContentRes = await request(app)
      .patch("/api/cms/content")
      .set("Cookie", adminCookie)
      .send({ heroEyebrow: patchedEyebrow });
    expect(patchContentRes.status).toBe(200);
    expect(patchContentRes.body.data.content.heroEyebrow).toBe(patchedEyebrow);

    const publicAfterContent = await request(app).get("/api/public/cms");
    expect(publicAfterContent.status).toBe(200);
    expect(publicAfterContent.body.data.content.heroEyebrow).toBe(
      patchedEyebrow
    );

    // Restore original eyebrow cleanly
    const restoreRes = await request(app)
      .patch("/api/cms/content")
      .set("Cookie", adminCookie)
      .send({ heroEyebrow: originalEyebrow });
    expect(restoreRes.status).toBe(200);

    // Create, toggle hidden, and delete temporary service module
    const svcSlug = `temp-cms-service-${Date.now()}`;
    const createSvc = await request(app)
      .post("/api/cms/services")
      .set("Cookie", adminCookie)
      .send({
        title: "Temporary Verification Courier",
        slug: svcSlug,
        badge: "Test Module",
        shortDescription: "Automated CMS verification service card.",
        fullDescription: "Full automated verification description for CMS module.",
        highlights: ["Automated check"],
        estimatedTransit: "Same Day",
        icon: "truck",
        sortOrder: 99,
        isActive: true,
      });
    expect(createSvc.status).toBe(201);
    const svcId = createSvc.body.data.service.id as string;

    const hideSvc = await request(app)
      .patch(`/api/cms/services/${svcId}`)
      .set("Cookie", adminCookie)
      .send({ isActive: false });
    expect(hideSvc.status).toBe(200);

    const publicHiddenCheck = await request(app).get("/api/public/cms");
    expect(
      (publicHiddenCheck.body.data.services as Array<{ id: string }>).some(
        (s) => s.id === svcId
      )
    ).toBe(false);

    const delSvc = await request(app)
      .delete(`/api/cms/services/${svcId}`)
      .set("Cookie", adminCookie);
    expect(delSvc.status).toBe(200);

    // Create, update, and delete temporary FAQ
    const createFaq = await request(app)
      .post("/api/cms/faqs")
      .set("Cookie", adminCookie)
      .send({
        category: "tracking",
        question: "Temporary CMS verification FAQ?",
        answer: "Temporary answer removed after verification.",
        sortOrder: 99,
        isActive: true,
      });
    expect(createFaq.status).toBe(201);
    const faqId = createFaq.body.data.faq.id as string;

    const patchFaq = await request(app)
      .patch(`/api/cms/faqs/${faqId}`)
      .set("Cookie", adminCookie)
      .send({ category: "support" });
    expect(patchFaq.status).toBe(200);
    expect(patchFaq.body.data.faq.category).toBe("support");

    const delFaq = await request(app)
      .delete(`/api/cms/faqs/${faqId}`)
      .set("Cookie", adminCookie);
    expect(delFaq.status).toBe(200);

    // Public enquiry submission -> Admin list, update, delete
    const createEnq = await request(app)
      .post("/api/public/enquiries")
      .send({
        name: "Automated Enquiry Test",
        email: "enquiry.test@example.com",
        phone: "9876543210",
        subject: "Delivery schedule check",
        message: "Checking expected delivery timeline for automated verification.",
        source: "contact",
      });
    expect(createEnq.status).toBe(201);
    const enqId = createEnq.body.data.enquiry.id as string;
    expect(createEnq.body.data.enquiry.referenceCode).toMatch(/^ENQ-/);

    const listEnq = await request(app)
      .get("/api/enquiries?status=NEW")
      .set("Cookie", adminCookie);
    expect(listEnq.status).toBe(200);
    expect(
      (listEnq.body.data.items as Array<{ id: string }>).some(
        (item) => item.id === enqId
      )
    ).toBe(true);

    const patchEnq = await request(app)
      .patch(`/api/enquiries/${enqId}`)
      .set("Cookie", adminCookie)
      .send({ status: "RESOLVED", adminNote: "Verified and closed." });
    expect(patchEnq.status).toBe(200);
    expect(patchEnq.body.data.enquiry.status).toBe("RESOLVED");

    const delEnq = await request(app)
      .delete(`/api/enquiries/${enqId}`)
      .set("Cookie", adminCookie);
    expect(delEnq.status).toBe(200);
  }, 60000);

  it("enforces report validation, CSV sanitization, and logo upload security", async () => {
    const badRange = await request(app)
      .get("/api/reports/summary?startDate=2026-12-20&endDate=2026-12-01")
      .set("Cookie", adminCookie);
    expect(badRange.status).toBe(400);

    const csvRes = await request(app)
      .get("/api/reports/export?scope=all")
      .set("Cookie", adminCookie);
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).not.toContain("INTERNAL-DO-NOT-LEAK");

    // Reject SVG masquerading as PNG
    const badLogo = await request(app)
      .post("/api/settings/company/logo")
      .set("Cookie", adminCookie)
      .attach(
        "logo",
        Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
        { filename: "evil.png", contentType: "image/png" }
      );
    expect(badLogo.status).toBe(400);

    // Accept valid PNG logo
    const goodLogo = await request(app)
      .post("/api/settings/company/logo")
      .set("Cookie", adminCookie)
      .attach("logo", Buffer.from(VALID_PNG_BASE64, "base64"), {
        filename: "logo.png",
        contentType: "image/png",
      });
    expect(goodLogo.status).toBe(200);
    expect(goodLogo.body.data.settings.hasLogo).toBe(true);
  });
});
