import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import {
  handleGetDashboardStats,
  handleGetRecentActivity,
  handleGetRecentShipments,
} from "./dashboard.controller";

const dashboardRoutes = Router();

dashboardRoutes.use(authenticateAdmin);
dashboardRoutes.get("/stats", handleGetDashboardStats);
dashboardRoutes.get("/recent-shipments", handleGetRecentShipments);
dashboardRoutes.get("/recent-activity", handleGetRecentActivity);

export default dashboardRoutes;
