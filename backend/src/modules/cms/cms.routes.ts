import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import {
  handleCreateCourierService,
  handleCreateWebsiteFaq,
  handleDeleteCourierService,
  handleDeleteWebsiteFaq,
  handleGetAdminCms,
  handleServiceImageUploadMiddleware,
  handleUpdateCourierService,
  handleUpdateWebsiteContent,
  handleUpdateWebsiteFaq,
  handleUploadCourierServiceImage,
  handleUploadWhyChooseImage,
} from "./cms.controller";

const cmsRoutes = Router();

cmsRoutes.use(authenticateAdmin);

cmsRoutes.get("/", handleGetAdminCms);
cmsRoutes.patch("/content", handleUpdateWebsiteContent);
cmsRoutes.post(
  "/why-us/:index/image",
  handleServiceImageUploadMiddleware,
  handleUploadWhyChooseImage
);

cmsRoutes.post("/services", handleCreateCourierService);
cmsRoutes.patch("/services/:id", handleUpdateCourierService);
cmsRoutes.post(
  "/services/:id/image",
  handleServiceImageUploadMiddleware,
  handleUploadCourierServiceImage
);
cmsRoutes.delete("/services/:id", handleDeleteCourierService);

cmsRoutes.post("/faqs", handleCreateWebsiteFaq);
cmsRoutes.patch("/faqs/:id", handleUpdateWebsiteFaq);
cmsRoutes.delete("/faqs/:id", handleDeleteWebsiteFaq);

export default cmsRoutes;
