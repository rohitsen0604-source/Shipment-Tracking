import { Router } from "express";
import { authenticateAdmin } from "../../middleware/authMiddleware";
import { createRateLimiter } from "../../middleware/rateLimiter";
import {
  handleChangePassword,
  handleGetMe,
  handleLogin,
  handleLogout,
  handleUpdateProfile,
} from "./auth.controller";

const authRoutes = Router();

const loginRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 20,
  keyPrefix: "admin-login",
});

authRoutes.post("/login", loginRateLimiter, handleLogin);
authRoutes.get("/me", authenticateAdmin, handleGetMe);
authRoutes.patch("/profile", authenticateAdmin, handleUpdateProfile);
authRoutes.post("/change-password", authenticateAdmin, handleChangePassword);
authRoutes.post("/logout", handleLogout);

export default authRoutes;
