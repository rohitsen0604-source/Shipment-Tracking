import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/errorHandler";
import {
  exportReportShipmentsCsv,
  getDeliveryPerformance,
  getReportsSummary,
  getShipmentVolumeSeries,
  getStatusDistribution,
  getTopDestinations,
  listReportShipments,
} from "./reports.service";
import {
  type ReportsFilterQuery,
  reportsFilterSchema,
} from "./reports.validation";

const parseReportsFilter = (req: Request): ReportsFilterQuery => {
  const parsed = reportsFilterSchema.safeParse(req.query);
  if (!parsed.success) {
    throw new AppError(
      parsed.error.issues[0]?.message ?? "Invalid report filter parameters.",
      400,
      "VALIDATION_ERROR",
      parsed.error.flatten().fieldErrors
    );
  }
  return parsed.data;
};

export const handleGetReportsSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filters = parseReportsFilter(req);
    const summary = await getReportsSummary(filters);
    res.status(200).json({
      success: true,
      data: {
        summary,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetShipmentVolume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filters = parseReportsFilter(req);
    const volume = await getShipmentVolumeSeries(filters);
    res.status(200).json({
      success: true,
      data: volume,
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetStatusDistribution = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filters = parseReportsFilter(req);
    const items = await getStatusDistribution(filters);
    res.status(200).json({
      success: true,
      data: {
        items,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetDeliveryPerformance = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filters = parseReportsFilter(req);
    const performance = await getDeliveryPerformance(filters);
    res.status(200).json({
      success: true,
      data: performance,
    });
  } catch (error) {
    next(error);
  }
};

export const handleGetTopDestinations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filters = parseReportsFilter(req);
    const items = await getTopDestinations(filters);
    res.status(200).json({
      success: true,
      data: {
        items,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const handleListReportShipments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filters = parseReportsFilter(req);
    const result = await listReportShipments(filters);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const handleExportReportShipmentsCsv = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filters = parseReportsFilter(req);
    const { buffer, filename } = await exportReportShipmentsCsv(filters);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", String(buffer.length));
    res.setHeader("Cache-Control", "no-store");
    res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};
