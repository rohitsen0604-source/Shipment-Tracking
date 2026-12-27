import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import {
  handleDeleteEnquiry,
  handleListEnquiries,
  handleUpdateEnquiry,
} from "./enquiries.controller";

const enquiriesRoutes = Router();

enquiriesRoutes.use(authenticateAdmin);

enquiriesRoutes.get("/", handleListEnquiries);
enquiriesRoutes.patch("/:id", handleUpdateEnquiry);
enquiriesRoutes.delete("/:id", handleDeleteEnquiry);

export default enquiriesRoutes;
