import type { NextFunction, Request, Response } from "express";
import { AppError } from "../middleware/errorHandler";

export const createModulePendingHandler =
  (moduleName: string) =>
  (_req: Request, _res: Response, next: NextFunction): void => {
    next(
      new AppError(
        `${moduleName} endpoint is scaffolded and scheduled for the feature implementation phase.`,
        501,
        "MODULE_NOT_IMPLEMENTED"
      )
    );
  };
