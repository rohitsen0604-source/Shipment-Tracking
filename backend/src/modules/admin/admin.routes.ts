import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import { handleGetMe } from "../auth/auth.controller";
import { createModulePendingHandler } from "../../utils/modulePending";

const adminRoutes = Router();

adminRoutes.use(authenticateAdmin);
adminRoutes.get("/profile", handleGetMe);
adminRoutes.patch(
  "/profile",
  createModulePendingHandler("Admin profile update")
);

export default adminRoutes;
