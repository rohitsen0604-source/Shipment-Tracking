import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import {
  handleDeleteCompanyLogo,
  handleGetAdminCompanySettings,
  handleLogoUploadMiddleware,
  handleUpdateAdminCompanySettings,
  handleUploadCompanyLogo,
} from "./settings.controller";

const settingsRoutes = Router();

settingsRoutes.use(authenticateAdmin);

settingsRoutes.get("/company", handleGetAdminCompanySettings);
settingsRoutes.patch("/company", handleUpdateAdminCompanySettings);
settingsRoutes.post(
  "/company/logo",
  handleLogoUploadMiddleware,
  handleUploadCompanyLogo
);
settingsRoutes.delete("/company/logo", handleDeleteCompanyLogo);

export default settingsRoutes;
