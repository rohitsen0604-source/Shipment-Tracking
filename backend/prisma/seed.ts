import dotenv from "dotenv";
import { PrismaClient, ShipmentStatus } from "@prisma/client";
import { hashPassword } from "../src/utils/password";

dotenv.config();

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const adminName = process.env.SEED_ADMIN_NAME?.trim() || "Operations Admin";
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();

  if (!adminEmail || !adminPassword) {
    throw new Error(
      "SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in backend/.env before running the development seed."
    );
  }

  if (adminPassword.length < 8) {
    throw new Error("SEED_ADMIN_PASSWORD must be at least 8 characters long.");
  }

  const passwordHash = await hashPassword(adminPassword);

  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash,
      isActive: true,
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      isActive: true,
    },
  });

  console.log(`[Seed] Upserted development admin: ${admin.email}`);

  const sampleShipments = [
    {
      trackingNumber: "TRK-2612-8K4M9P2X",
      senderName: "Northline Retail Supply",
      receiverName: "Aarav Mehta",
      origin: "Mumbai Hub",
      destination: "Bengaluru Central",
      shipmentType: "Express Delivery",
      packageDescription: "Electronics Parcel",
      weightKg: 2.4,
      currentStatus: ShipmentStatus.OUT_FOR_DELIVERY,
      bookingDate: new Date("2026-12-14T09:15:00Z"),
      expectedDeliveryDate: new Date("2026-12-16T18:00:00Z"),
      history: [
        {
          status: ShipmentStatus.BOOKED,
          location: "Mumbai South Counter",
          eventDate: "2026-12-14",
          eventTime: "09:15",
          description: "Consignment booked and airway bill generated.",
        },
        {
          status: ShipmentStatus.PICKED_UP,
          location: "Mumbai Hub",
          eventDate: "2026-12-14",
          eventTime: "13:40",
          description: "Parcel picked up by courier dispatch unit.",
        },
        {
          status: ShipmentStatus.IN_TRANSIT,
          location: "Pune Expressway Corridor",
          eventDate: "2026-12-15",
          eventTime: "04:20",
          description: "Line-haul express vehicle departed toward Bengaluru.",
        },
        {
          status: ShipmentStatus.ARRIVED_AT_HUB,
          location: "Bengaluru Sorting Facility",
          eventDate: "2026-12-16",
          eventTime: "06:45",
          description: "Parcel arrived and cleared regional sortation.",
        },
        {
          status: ShipmentStatus.OUT_FOR_DELIVERY,
          location: "Bengaluru Central Dispatch",
          eventDate: "2026-12-16",
          eventTime: "10:10",
          description: "Assigned to final-mile delivery courier.",
        },
      ],
    },
    {
      trackingNumber: "TRK-2612-4R7N2Q9W",
      senderName: "Atelier Craft Co.",
      receiverName: "Priya Sharma",
      origin: "Delhi NCR",
      destination: "Jaipur City",
      shipmentType: "Domestic Courier",
      packageDescription: "Documents & Samples",
      weightKg: 0.8,
      currentStatus: ShipmentStatus.DELIVERED,
      bookingDate: new Date("2026-12-12T10:00:00Z"),
      expectedDeliveryDate: new Date("2026-12-13T17:00:00Z"),
      history: [
        {
          status: ShipmentStatus.BOOKED,
          location: "Delhi Connaught Desk",
          eventDate: "2026-12-12",
          eventTime: "10:00",
          description: "Shipment registered at origin desk.",
        },
        {
          status: ShipmentStatus.IN_TRANSIT,
          location: "Gurugram Transit Hub",
          eventDate: "2026-12-12",
          eventTime: "18:30",
          description: "Dispatched on overnight regional shuttle.",
        },
        {
          status: ShipmentStatus.DELIVERED,
          location: "Jaipur City",
          eventDate: "2026-12-13",
          eventTime: "14:25",
          description: "Delivered and signed at recipient desk.",
        },
      ],
    },
    {
      trackingNumber: "TRK-2612-9M3V6B1Z",
      senderName: "Apex Hardware Ltd.",
      receiverName: "Rohan Verma",
      origin: "Chennai Port Hub",
      destination: "Hyderabad Tech Park",
      shipmentType: "Business Logistics",
      packageDescription: "Server Components",
      weightKg: 6.5,
      currentStatus: ShipmentStatus.IN_TRANSIT,
      bookingDate: new Date("2026-12-15T11:30:00Z"),
      expectedDeliveryDate: new Date("2026-12-17T18:00:00Z"),
      history: [
        {
          status: ShipmentStatus.BOOKED,
          location: "Chennai Port Hub",
          eventDate: "2026-12-15",
          eventTime: "11:30",
          description: "Commercial shipment manifested.",
        },
        {
          status: ShipmentStatus.PICKED_UP,
          location: "Chennai Port Hub",
          eventDate: "2026-12-15",
          eventTime: "15:05",
          description: "Loaded onto sealed freight carrier.",
        },
        {
          status: ShipmentStatus.IN_TRANSIT,
          location: "Nellore Highway Checkpoint",
          eventDate: "2026-12-16",
          eventTime: "08:15",
          description: "In transit along NH-16 corridor.",
        },
      ],
    },
    {
      trackingNumber: "TRK-2612-5C8X1L4K",
      senderName: "Verve Apparel",
      receiverName: "Neha Kapoor",
      origin: "Ahmedabad Hub",
      destination: "Surat South",
      shipmentType: "Parcel Transportation",
      packageDescription: "Apparel Box",
      weightKg: 1.5,
      currentStatus: ShipmentStatus.BOOKED,
      bookingDate: new Date("2026-12-16T14:00:00Z"),
      expectedDeliveryDate: new Date("2026-12-18T18:00:00Z"),
      history: [
        {
          status: ShipmentStatus.BOOKED,
          location: "Ahmedabad Hub",
          eventDate: "2026-12-16",
          eventTime: "14:00",
          description: "Booking confirmed, awaiting pickup dispatch.",
        },
      ],
    },
    {
      trackingNumber: "TRK-2612-2H6D9F3J",
      senderName: "MedSupply Direct",
      receiverName: "Dr. Kavita Nair",
      origin: "Kochi Hub",
      destination: "Coimbatore Main",
      shipmentType: "Express Delivery",
      packageDescription: "Diagnostic Kit",
      weightKg: 1.2,
      currentStatus: ShipmentStatus.DELIVERY_FAILED,
      bookingDate: new Date("2026-12-14T08:00:00Z"),
      expectedDeliveryDate: new Date("2026-12-15T18:00:00Z"),
      history: [
        {
          status: ShipmentStatus.BOOKED,
          location: "Kochi Hub",
          eventDate: "2026-12-14",
          eventTime: "08:00",
          description: "Priority parcel registered.",
        },
        {
          status: ShipmentStatus.OUT_FOR_DELIVERY,
          location: "Coimbatore Main",
          eventDate: "2026-12-15",
          eventTime: "11:20",
          description: "Out for delivery with regional courier.",
        },
        {
          status: ShipmentStatus.DELIVERY_FAILED,
          location: "Coimbatore Main",
          eventDate: "2026-12-15",
          eventTime: "16:40",
          description: "Recipient clinic closed; re-attempt scheduled.",
        },
      ],
    },
  ];

  for (const item of sampleShipments) {
    const existing = await prisma.shipment.findUnique({
      where: { trackingNumber: item.trackingNumber },
    });

    if (!existing) {
      await prisma.shipment.create({
        data: {
          trackingNumber: item.trackingNumber,
          senderName: item.senderName,
          receiverName: item.receiverName,
          origin: item.origin,
          destination: item.destination,
          shipmentType: item.shipmentType,
          parcelDescription: item.packageDescription,
          weight: item.weightKg,
          packageCount: 1,
          senderPhone: "9876543210",
          senderAddress: "14 Commerce Park",
          senderCity: item.origin,
          senderState: "Maharashtra",
          senderPincode: "400001",
          receiverPhone: "9876501234",
          receiverAddress: "22 Residency Road",
          receiverCity: item.destination,
          receiverState: "Karnataka",
          receiverPincode: "560001",
          currentStatus: item.currentStatus,
          bookingDate: item.bookingDate,
          expectedDeliveryDate: item.expectedDeliveryDate,
          createdById: admin.id,
          trackingHistory: {
            create: item.history.map((h) => ({
              ...h,
              updatedByAdminId: admin.id,
            })),
          },
        },
      });
      console.log(`[Seed] Created sample shipment: ${item.trackingNumber}`);
    }
  }
}

main()
  .catch((error) => {
    console.error("[Seed] Error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
