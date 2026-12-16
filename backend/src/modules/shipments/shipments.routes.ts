import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import { createRateLimiter } from "../../middleware/rateLimiter";
import { handleGetShipmentHistory } from "../tracking/tracking.controller";
import {
  handleDownloadShipmentReceiptPdf,
  handleGetShipmentReceiptData,
} from "../receipts/receipts.controller";
import {
  handleArchiveShipment,
  handleCreateShipment,
  handleGetShipmentById,
  handleListShipments,
  handlePublicTrackShipment,
  handleUpdateShipment,
  handleUpdateShipmentStatus,
} from "./shipments.controller";

const shipmentsRoutes = Router();

const publicTrackingLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 120,
  keyPrefix: "public-track",
});

const adminMutationLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 60,
  keyPrefix: "admin-shipment-write",
});

// Public read-only customer tracking endpoint
shipmentsRoutes.get(
  "/track/:trackingNumber",
  publicTrackingLimiter,
  handlePublicTrackShipment
);

// Protected admin shipment management endpoints
shipmentsRoutes.get("/", authenticateAdmin, handleListShipments);
shipmentsRoutes.post(
  "/",
  authenticateAdmin,
  adminMutationLimiter,
  handleCreateShipment
);
shipmentsRoutes.get("/:id", authenticateAdmin, handleGetShipmentById);
shipmentsRoutes.get("/:id/history", authenticateAdmin, handleGetShipmentHistory);
shipmentsRoutes.get(
  "/:id/receipt-data",
  authenticateAdmin,
  handleGetShipmentReceiptData
);
shipmentsRoutes.get(
  "/:id/receipt",
  authenticateAdmin,
  handleDownloadShipmentReceiptPdf
);
shipmentsRoutes.patch(
  "/:id",
  authenticateAdmin,
  adminMutationLimiter,
  handleUpdateShipment
);
shipmentsRoutes.patch(
  "/:id/status",
  authenticateAdmin,
  adminMutationLimiter,
  handleUpdateShipmentStatus
);
shipmentsRoutes.delete(
  "/:id",
  authenticateAdmin,
  adminMutationLimiter,
  handleArchiveShipment
);

export default shipmentsRoutes;
