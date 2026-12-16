import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../middleware/errorHandler";
import {
  generateShipmentReceiptPdf,
  getShipmentReceiptData,
  type ReceiptFormat,
} from "./receipts.service";

const parseFormat = (raw: unknown): ReceiptFormat => {
  if (raw === undefined || raw === null || raw === "") return "a4";
  if (typeof raw === "string") {
    const lower = raw.trim().toLowerCase();
    if (lower === "a4" || lower === "label") {
      return lower;
    }
  }
  throw new AppError(
    "Invalid receipt format. Supported formats: a4, label.",
    400,
    "INVALID_RECEIPT_FORMAT"
  );
};

export const handleGetShipmentReceiptData = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const data = await getShipmentReceiptData(id ?? "");
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const handleDownloadShipmentReceiptPdf = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const format = parseFormat(req.query.format);

    const { buffer, filename } = await generateShipmentReceiptPdf(
      id ?? "",
      format
    );

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", String(buffer.length));
    res.setHeader("Cache-Control", "no-store");
    res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};
