import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import {
  handleCreateCourierService,
  handleCreateWebsiteFaq,
  handleDeleteCourierService,
  handleDeleteWebsiteFaq,
  handleGetAdminCms,
  handleUpdateCourierService,
  handleUpdateWebsiteContent,
  handleUpdateWebsiteFaq,
} from "./cms.controller";

const cmsRoutes = Router();

cmsRoutes.use(authenticateAdmin);

cmsRoutes.get("/", handleGetAdminCms);
cmsRoutes.patch("/content", handleUpdateWebsiteContent);

cmsRoutes.post("/services", handleCreateCourierService);
cmsRoutes.patch("/services/:id", handleUpdateCourierService);
cmsRoutes.delete("/services/:id", handleDeleteCourierService);

cmsRoutes.post("/faqs", handleCreateWebsiteFaq);
cmsRoutes.patch("/faqs/:id", handleUpdateWebsiteFaq);
cmsRoutes.delete("/faqs/:id", handleDeleteWebsiteFaq);

export default cmsRoutes;
