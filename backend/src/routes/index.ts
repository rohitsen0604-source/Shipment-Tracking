import { Router } from "express";
import adminRoutes from "../modules/admin/admin.routes";
import authRoutes from "../modules/auth/auth.routes";
import cmsRoutes from "../modules/cms/cms.routes";
import dashboardRoutes from "../modules/dashboard/dashboard.routes";
import enquiriesRoutes from "../modules/enquiries/enquiries.routes";
import reportsRoutes from "../modules/reports/reports.routes";
import publicRoutes from "../modules/settings/public.routes";
import settingsRoutes from "../modules/settings/settings.routes";
import shipmentsRoutes from "../modules/shipments/shipments.routes";
import trackingRoutes, {
  trackingHistoryRoutes,
} from "../modules/tracking/tracking.routes";
import healthRoutes from "./healthRoutes";

const apiRouter = Router();

apiRouter.use("/health", healthRoutes);
apiRouter.use("/auth", authRoutes);
apiRouter.use("/admin", adminRoutes);
apiRouter.use("/dashboard", dashboardRoutes);
apiRouter.use("/shipments", shipmentsRoutes);
apiRouter.use("/tracking", trackingRoutes);
apiRouter.use("/tracking-history", trackingHistoryRoutes);
apiRouter.use("/reports", reportsRoutes);
apiRouter.use("/settings", settingsRoutes);
apiRouter.use("/cms", cmsRoutes);
apiRouter.use("/enquiries", enquiriesRoutes);
apiRouter.use("/public", publicRoutes);

export default apiRouter;
