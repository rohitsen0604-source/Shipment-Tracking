import type { NextFunction, Request, Response } from "express";
import {
  getDashboardStats,
  getRecentActivity,
  getRecentShipments,
} from "./dashboard.service";

export const handleGetDashboardStats = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await getDashboardStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetRecentShipments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limitParam = req.query.limit ? Number(req.query.limit) : undefined;
    const shipments = await getRecentShipments(limitParam);
    res.status(200).json({
      success: true,
      data: shipments,
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetRecentActivity = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limitParam = req.query.limit ? Number(req.query.limit) : undefined;
    const activity = await getRecentActivity(limitParam);
    res.status(200).json({
      success: true,
      data: activity,
    });
  } catch (error) {
    next(error);
  }
};
