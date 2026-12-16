import dotenv from "dotenv";
import { PrismaClient, ShipmentStatus, TrackingEventType } from "@prisma/client";
import { formatIstDate, formatIstTime } from "../src/utils/istTime";
import { generateTrackingNumber } from "../src/utils/trackingId";

dotenv.config();

const DEMO_MARKER = "[DEMO_DATASET_V1]";
const prisma = new PrismaClient();

interface RouteSpec {
  origin: string;
  originCity: string;
  originState: string;
  originPin: string;
  destination: string;
  destCity: string;
  destState: string;
  destPin: string;
  hub: string;
}

const ROUTES: RouteSpec[] = [
  {
    origin: "Indore Central Hub",
    originCity: "Indore",
    originState: "Madhya Pradesh",
    originPin: "452001",
    destination: "Mumbai Andheri Hub",
    destCity: "Mumbai",
    destState: "Maharashtra",
    destPin: "400069",
    hub: "Nashik Sorting Centre",
  },
  {
    origin: "Indore South Desk",
    originCity: "Indore",
    originState: "Madhya Pradesh",
    originPin: "452010",
    destination: "Bhopal MP Nagar",
    destCity: "Bhopal",
    destState: "Madhya Pradesh",
    destPin: "462011",
    hub: "Dewas Transit Hub",
  },
  {
    origin: "Mumbai BKC Dispatch",
    originCity: "Mumbai",
    originState: "Maharashtra",
    originPin: "400051",
    destination: "Pune Hinjewadi",
    destCity: "Pune",
    destState: "Maharashtra",
    destPin: "411057",
    hub: "Lonavala Regional Hub",
  },
  {
    origin: "Delhi Okhla Facility",
    originCity: "New Delhi",
    originState: "Delhi",
    originPin: "110020",
    destination: "Jaipur MI Road",
    destCity: "Jaipur",
    destState: "Rajasthan",
    destPin: "302001",
    hub: "Gurugram Gateway Hub",
  },
  {
    origin: "Ahmedabad SG Highway",
    originCity: "Ahmedabad",
    originState: "Gujarat",
    originPin: "380015",
    destination: "Surat Ring Road",
    destCity: "Surat",
    destState: "Gujarat",
    destPin: "395002",
    hub: "Vadodara Hub",
  },
  {
    origin: "Bengaluru Electronic City",
    originCity: "Bengaluru",
    originState: "Karnataka",
    originPin: "560100",
    destination: "Hyderabad HITEC City",
    destCity: "Hyderabad",
    destState: "Telangana",
    destPin: "500081",
    hub: "Kurnool Transit Point",
  },
  {
    origin: "Chennai Guindy Hub",
    originCity: "Chennai",
    originState: "Tamil Nadu",
    originPin: "600032",
    destination: "Kolkata Salt Lake",
    destCity: "Kolkata",
    destState: "West Bengal",
    destPin: "700091",
    hub: "Bhubaneswar Air Hub",
  },
];

const DEMO_STATUS_PLAN: ShipmentStatus[] = [
  ShipmentStatus.DELIVERED,
  ShipmentStatus.DELIVERED,
  ShipmentStatus.DELIVERED,
  ShipmentStatus.DELIVERED,
  ShipmentStatus.DELIVERED,
  ShipmentStatus.DELIVERED,
  ShipmentStatus.DELIVERED,
  ShipmentStatus.DELIVERED,
  ShipmentStatus.OUT_FOR_DELIVERY,
  ShipmentStatus.OUT_FOR_DELIVERY,
  ShipmentStatus.OUT_FOR_DELIVERY,
  ShipmentStatus.OUT_FOR_DELIVERY,
  ShipmentStatus.ARRIVED_AT_HUB,
  ShipmentStatus.ARRIVED_AT_HUB,
  ShipmentStatus.ARRIVED_AT_HUB,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.PICKED_UP,
  ShipmentStatus.PICKED_UP,
  ShipmentStatus.PICKED_UP,
  ShipmentStatus.BOOKED,
  ShipmentStatus.BOOKED,
  ShipmentStatus.BOOKED,
  ShipmentStatus.DELIVERY_FAILED,
  ShipmentStatus.RETURNED,
  ShipmentStatus.ON_HOLD,
  ShipmentStatus.CANCELLED,
];

const SHIPMENT_TYPES = [
  "Express Air",
  "Surface Priority",
  "Business Logistics",
  "Same-Day Metro",
];

const DESCRIPTIONS = [
  "Sealed Medical Diagnostics Kit (Non-Hazardous)",
  "Commercial Sample Carton",
  "Printed Legal Documentation Set",
  "Retail Apparel Consignment",
  "Electronic Instrumentation Accessories",
  "Industrial Spare Components",
];

const SENDER_NAMES = [
  "Synthetic Sender Enterprises",
  "Demo Retail Ventures",
  "Malwa Sample Traders",
  "Vindhya Commercial Co.",
  "Deccan Demo Supplies",
  "Coastal Trade Demo",
];

const RECEIVER_NAMES = [
  "Rohan Kulkarni (Demo)",
  "Ananya Verma (Demo)",
  "Vikram Joshi (Demo)",
  "Meera Krishnan (Demo)",
  "Siddharth Patel (Demo)",
  "Kavita Nair (Demo)",
];

function buildChronologicalEvents(
  targetStatus: ShipmentStatus,
  route: RouteSpec,
  bookingTime: Date,
  adminId: string | null
) {
  const mkEvent = (
    offsetHours: number,
    previousStatus: ShipmentStatus | null,
    status: ShipmentStatus,
    location: string,
    description: string
  ) => {
    const ts = new Date(bookingTime.getTime() + offsetHours * 3600 * 1000);
    return {
      previousStatus,
      status,
      location,
      eventDate: formatIstDate(ts),
      eventTime: formatIstTime(ts),
      eventTimestamp: ts,
      eventType: TrackingEventType.STATUS_UPDATE,
      description,
      updatedByAdminId: adminId,
    };
  };

  const events = [
    mkEvent(
      0,
      null,
      ShipmentStatus.BOOKED,
      route.origin,
      "Shipment booked in demo dataset and tracking number issued."
    ),
  ];

  if (targetStatus === ShipmentStatus.BOOKED) return events;
  if (targetStatus === ShipmentStatus.CANCELLED) {
    events.push(
      mkEvent(
        2,
        ShipmentStatus.BOOKED,
        ShipmentStatus.CANCELLED,
        route.origin,
        "Demo shipment cancelled prior to dispatch pickup."
      )
    );
    return events;
  }

  events.push(
    mkEvent(
      3,
      ShipmentStatus.BOOKED,
      ShipmentStatus.PICKED_UP,
      route.origin,
      "Consignment picked up and scanned at origin desk."
    )
  );
  if (targetStatus === ShipmentStatus.PICKED_UP) return events;

  events.push(
    mkEvent(
      11,
      ShipmentStatus.PICKED_UP,
      ShipmentStatus.IN_TRANSIT,
      `${route.originCity} Linehaul Corridor`,
      `Shipment departed ${route.originCity} en route to ${route.hub}.`
    )
  );
  if (targetStatus === ShipmentStatus.IN_TRANSIT) return events;

  if (targetStatus === ShipmentStatus.ON_HOLD) {
    events.push(
      mkEvent(
        18,
        ShipmentStatus.IN_TRANSIT,
        ShipmentStatus.ON_HOLD,
        route.hub,
        "Held temporarily at transit facility for route verification."
      )
    );
    return events;
  }

  events.push(
    mkEvent(
      22,
      ShipmentStatus.IN_TRANSIT,
      ShipmentStatus.ARRIVED_AT_HUB,
      route.hub,
      `Parcel arrived and sorted at ${route.hub}.`
    )
  );
  if (targetStatus === ShipmentStatus.ARRIVED_AT_HUB) return events;

  events.push(
    mkEvent(
      34,
      ShipmentStatus.ARRIVED_AT_HUB,
      ShipmentStatus.OUT_FOR_DELIVERY,
      route.destination,
      `Assigned for final-mile delivery in ${route.destCity}.`
    )
  );
  if (targetStatus === ShipmentStatus.OUT_FOR_DELIVERY) return events;

  if (targetStatus === ShipmentStatus.DELIVERED) {
    events.push(
      mkEvent(
        39,
        ShipmentStatus.OUT_FOR_DELIVERY,
        ShipmentStatus.DELIVERED,
        route.destination,
        `Delivered to recipient at ${route.destCity}.`
      )
    );
    return events;
  }

  events.push(
    mkEvent(
      38,
      ShipmentStatus.OUT_FOR_DELIVERY,
      ShipmentStatus.DELIVERY_FAILED,
      route.destination,
      "Delivery attempt unsuccessful; consignee unavailable at premises."
    )
  );
  if (targetStatus === ShipmentStatus.DELIVERY_FAILED) return events;

  events.push(
    mkEvent(
      52,
      ShipmentStatus.DELIVERY_FAILED,
      ShipmentStatus.RETURNED,
      route.origin,
      "Consignment returned to origin hub following failed delivery attempts."
    )
  );
  return events;
}

async function cleanupDemoData(): Promise<void> {
  if (!process.argv.includes("--confirm-delete-demo")) {
    throw new Error(
      "Refusing cleanup without explicit confirmation flag: --confirm-delete-demo"
    );
  }

  const deleted = await prisma.shipment.deleteMany({
    where: { internalNotes: { contains: DEMO_MARKER } },
  });
  console.log(
    `[Demo Cleanup] Removed ${deleted.count} synthetic demo shipments.`
  );
}

async function seedDemoData(): Promise<void> {
  const existingDemo = await prisma.shipment.findMany({
    where: { internalNotes: { contains: DEMO_MARKER } },
    select: { trackingNumber: true, currentStatus: true },
    orderBy: { bookingDate: "desc" },
  });

  if (existingDemo.length >= DEMO_STATUS_PLAN.length) {
    console.log(
      `[Demo Seed] ${existingDemo.length} synthetic demo records already exist. Skipping duplicate creation.`
    );
    console.log(
      "[Demo Seed] Sample tracking IDs:",
      existingDemo.slice(0, 6).map((s) => `${s.trackingNumber} (${s.currentStatus})`)
    );
    return;
  }

  // Ensure CompanySettings exists without overwriting customized client branding
  const existingCompany = await prisma.companySettings.findUnique({
    where: { id: "default" },
  });
  if (!existingCompany) {
    await prisma.companySettings.create({
      data: {
        id: "default",
        companyName: "Meridian Courier",
        tagline: "Precision Courier & Parcel Logistics",
        trackingPrefix: "TRK",
        customerTrackingUrl:
          process.env.CUSTOMER_PUBLIC_URL || "http://localhost:3000",
      },
    });
  }

  const admin = await prisma.admin.findFirst({
    where: { isActive: true },
    select: { id: true, email: true },
  });

  const now = new Date();
  const createdNumbers: Array<{ trackingNumber: string; status: ShipmentStatus }> = [];

  await prisma.$transaction(async (tx) => {
    for (let i = existingDemo.length; i < DEMO_STATUS_PLAN.length; i += 1) {
      const targetStatus = DEMO_STATUS_PLAN[i];
      const route = ROUTES[i % ROUTES.length];
      const daysAgo = 1 + (i % 24);
      const bookingDate = new Date(
        now.getTime() - daysAgo * 24 * 3600 * 1000 - (i % 6) * 3600 * 1000
      );
      const expectedDeliveryDate = new Date(
        bookingDate.getTime() + 48 * 3600 * 1000
      );

      const events = buildChronologicalEvents(
        targetStatus,
        route,
        bookingDate,
        admin?.id ?? null
      );
      const lastEvent = events[events.length - 1];
      const trackingNumber = generateTrackingNumber("DEM");

      await tx.shipment.create({
        data: {
          trackingNumber,
          senderName: SENDER_NAMES[i % SENDER_NAMES.length],
          senderPhone: `9000000${String(100 + i).slice(-3)}`,
          senderEmail: `demo-sender-${i + 1}@example.invalid`,
          senderAddress: `${10 + i} Commercial Trade Block`,
          senderCity: route.originCity,
          senderState: route.originState,
          senderPincode: route.originPin,
          receiverName: RECEIVER_NAMES[i % RECEIVER_NAMES.length],
          receiverPhone: `9000001${String(100 + i).slice(-3)}`,
          receiverEmail: `demo-receiver-${i + 1}@example.invalid`,
          receiverAddress: `${40 + i} Synthetic Business Park`,
          receiverCity: route.destCity,
          receiverState: route.destState,
          receiverPincode: route.destPin,
          origin: route.origin,
          destination: route.destination,
          shipmentType: SHIPMENT_TYPES[i % SHIPMENT_TYPES.length],
          parcelDescription: DESCRIPTIONS[i % DESCRIPTIONS.length],
          packageCount: (i % 4) + 1,
          weight: Number((1.2 + (i % 9) * 0.8).toFixed(1)),
          dimensions: "32x24x16 cm",
          declaredValue: 1500 + (i % 6) * 1250,
          currentStatus: targetStatus,
          currentLocation: lastEvent.location,
          bookingDate,
          expectedDeliveryDate,
          deliveredAt:
            targetStatus === ShipmentStatus.DELIVERED
              ? lastEvent.eventTimestamp
              : null,
          version: events.length,
          internalNotes: `${DEMO_MARKER} Synthetic presentation demo record #${i + 1}.`,
          createdById: admin?.id ?? null,
          trackingHistory: {
            create: events,
          },
        },
      });

      createdNumbers.push({ trackingNumber, status: targetStatus });
    }
  }, { timeout: 60000, maxWait: 10000 });

  console.log(
    `[Demo Seed] Inserted ${createdNumbers.length} synthetic shipments.`
  );
  for (const row of createdNumbers) {
    console.log(`  - ${row.trackingNumber} [${row.status}]`);
  }
}

async function run(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SECURITY GUARD: seedDemo.ts refuses to run when NODE_ENV=production."
    );
  }

  const confirmed =
    process.env.ALLOW_DEMO_SEED === "true" ||
    process.argv.includes("--demo-confirm");
  if (!confirmed) {
    throw new Error(
      "Pass --demo-confirm or set ALLOW_DEMO_SEED=true to run the demo seed script."
    );
  }

  if (process.argv.includes("--cleanup")) {
    await cleanupDemoData();
  } else {
    await seedDemoData();
  }
}

run()
  .catch((err) => {
    console.error("[Demo Seed Error]", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
