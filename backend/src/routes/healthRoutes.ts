import { Router } from "express";
import {
  handleHealthCheck,
  handleLivenessCheck,
  handleReadinessCheck,
} from "../controllers/healthController";

const healthRoutes = Router();

healthRoutes.get("/", handleHealthCheck);
healthRoutes.get("/live", handleLivenessCheck);
healthRoutes.get("/ready", handleReadinessCheck);

export default healthRoutes;
