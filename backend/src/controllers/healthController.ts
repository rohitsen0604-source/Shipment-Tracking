import type { NextFunction, Request, Response } from "express";
import { getHealthStatus } from "../services/healthService";

export const handleHealthCheck = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await getHealthStatus();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const handleLivenessCheck = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    data: {
      status: "alive",
      service: "courier-tracking-api",
      timestamp: new Date().toISOString(),
    },
  });
};

export const handleReadinessCheck = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await getHealthStatus();
    const isReady = data.database === "connected";
    res.status(isReady ? 200 : 503).json({
      success: isReady,
      data: {
        ...data,
        ready: isReady,
      },
    });
  } catch (error) {
    next(error);
  }
};
