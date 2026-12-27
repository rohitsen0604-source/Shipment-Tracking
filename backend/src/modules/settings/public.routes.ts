import { Router } from "express";
import { handleGetPublicCms } from "../cms/cms.controller";
import {
  handleGetPublicCompanyBranding,
  handleGetPublicCompanyLogo,
} from "./settings.controller";

const publicRoutes = Router();

publicRoutes.get("/company", handleGetPublicCompanyBranding);
publicRoutes.get("/company/logo", handleGetPublicCompanyLogo);
publicRoutes.get("/cms", handleGetPublicCms);

export default publicRoutes;
