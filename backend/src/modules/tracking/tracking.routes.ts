import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import { handlePublicTrackShipment } from "../shipments/shipments.controller";
import {
  handleExportTrackingHistoryCsv,
  handleListGlobalTrackingHistory,
} from "./tracking.controller";

export const trackingRoutes = Router();
trackingRoutes.get("/:trackingNumber", handlePublicTrackShipment);

export const trackingHistoryRoutes = Router();
trackingHistoryRoutes.use(authenticateAdmin);
trackingHistoryRoutes.get("/", handleListGlobalTrackingHistory);
trackingHistoryRoutes.get("/export", handleExportTrackingHistoryCsv);

export default trackingRoutes;
