import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import {
  handleCreateCourierService,
  handleCreateWebsiteFaq,
  handleCreateWebsitePost,
  handleDeleteCourierService,
  handleDeleteWebsiteFaq,
  handleDeleteWebsitePost,
  handleGetAdminCms,
  handleServiceImageUploadMiddleware,
  handleUpdateCourierService,
  handleUpdateWebsiteContent,
  handleUpdateWebsiteFaq,
  handleUpdateWebsitePost,
  handleUploadCourierServiceImage,
  handleUploadWebsitePostImage,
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

cmsRoutes.post("/posts", handleCreateWebsitePost);
cmsRoutes.patch("/posts/:id", handleUpdateWebsitePost);
cmsRoutes.post(
  "/posts/:id/image",
  handleServiceImageUploadMiddleware,
  handleUploadWebsitePostImage
);
cmsRoutes.delete("/posts/:id", handleDeleteWebsitePost);

export default cmsRoutes;
