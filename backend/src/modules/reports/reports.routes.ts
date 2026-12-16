import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import {
  handleExportReportShipmentsCsv,
  handleGetDeliveryPerformance,
  handleGetReportsSummary,
  handleGetShipmentVolume,
  handleGetStatusDistribution,
  handleGetTopDestinations,
  handleListReportShipments,
} from "./reports.controller";

const reportsRoutes = Router();

reportsRoutes.use(authenticateAdmin);

reportsRoutes.get("/summary", handleGetReportsSummary);
reportsRoutes.get("/shipment-volume", handleGetShipmentVolume);
reportsRoutes.get("/status-distribution", handleGetStatusDistribution);
reportsRoutes.get("/delivery-performance", handleGetDeliveryPerformance);
reportsRoutes.get("/top-destinations", handleGetTopDestinations);
reportsRoutes.get("/shipments", handleListReportShipments);
reportsRoutes.get("/export", handleExportReportShipmentsCsv);

export default reportsRoutes;
