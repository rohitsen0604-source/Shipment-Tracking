import { Router } from "express";
import {
  handleGetPublicCompanyBranding,
  handleGetPublicCompanyLogo,
} from "./settings.controller";

const publicRoutes = Router();

publicRoutes.get("/company", handleGetPublicCompanyBranding);
publicRoutes.get("/company/logo", handleGetPublicCompanyLogo);

export default publicRoutes;
