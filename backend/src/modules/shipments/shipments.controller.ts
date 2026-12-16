import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/errorHandler";
import {
  archiveShipmentForAdmin,
  createShipment,
  getShipmentByIdForAdmin,
  listShipments,
  trackShipmentByNumber,
  updateShipmentForAdmin,
  updateShipmentStatus,
} from "./shipments.service";
import {
  createShipmentSchema,
  listShipmentsQuerySchema,
  updateShipmentSchema,
  updateShipmentStatusSchema,
} from "./shipments.validation";

export const handlePublicTrackShipment = async (
  req: Request<{ trackingNumber: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const shipment = await trackShipmentByNumber(
      req.params.trackingNumber ?? ""
    );
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.setHeader("Pragma", "no-cache");
    res.status(200).json({
      success: true,
      data: shipment,
    });
  } catch (error) {
    next(error);
  }
};

export const handleCreateShipment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.admin) {
      throw new AppError("Authentication is required.", 401, "UNAUTHORIZED");
    }

    const parsed = createShipmentSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new AppError(
        firstIssue?.message ?? "Invalid shipment payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const created = await createShipment(parsed.data, req.admin.adminId);
    res.status(201).json({
      success: true,
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const handleListShipments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = listShipmentsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.issues[0]?.message ?? "Invalid shipment query parameters.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const result = await listShipments(parsed.data);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetShipmentById = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const shipment = await getShipmentByIdForAdmin(req.params.id ?? "");
    res.status(200).json({
      success: true,
      data: shipment,
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateShipment = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = updateShipmentSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new AppError(
        firstIssue?.message ?? "Invalid shipment update payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const updated = await updateShipmentForAdmin(
      req.params.id ?? "",
      parsed.data
    );
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const handleUpdateShipmentStatus = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.admin) {
      throw new AppError("Authentication is required.", 401, "UNAUTHORIZED");
    }

    const parsed = updateShipmentStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new AppError(
        firstIssue?.message ?? "Invalid status update payload.",
        400,
        "VALIDATION_ERROR",
        parsed.error.flatten().fieldErrors
      );
    }

    const updated = await updateShipmentStatus(
      req.params.id ?? "",
      parsed.data,
      req.admin.adminId
    );
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const handleArchiveShipment = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const archived = await archiveShipmentForAdmin(req.params.id ?? "");
    res.status(200).json({
      success: true,
      data: archived,
    });
  } catch (error) {
    next(error);
  }
};
