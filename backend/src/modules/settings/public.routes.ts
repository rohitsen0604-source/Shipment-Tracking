import { Router } from "express";
import {
  handleGetPublicCms,
  handleGetPublicServiceImage,
  handleGetPublicWhyChooseImage,
} from "../cms/cms.controller";
import { handleCreatePublicEnquiry } from "../enquiries/enquiries.controller";
import {
  handleGetPublicCompanyBranding,
  handleGetPublicCompanyLogo,
} from "./settings.controller";

const publicRoutes = Router();

publicRoutes.get("/company", handleGetPublicCompanyBranding);
publicRoutes.get("/company/logo", handleGetPublicCompanyLogo);
publicRoutes.get("/cms", handleGetPublicCms);
publicRoutes.get("/cms/services/:id/image", handleGetPublicServiceImage);
publicRoutes.get("/cms/why-us/:index/image", handleGetPublicWhyChooseImage);
publicRoutes.post("/enquiries", handleCreatePublicEnquiry);

export default publicRoutes;
