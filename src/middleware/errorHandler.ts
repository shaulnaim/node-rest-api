import { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../types";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error(`[ERROR] ${err.message}`);

  if (err instanceof AppError) {
    const response: ApiResponse<null> = {
      success: false,
      error: err.message,
    };
    res.status(err.statusCode).json(response);
    return;
  }

  const response: ApiResponse<null> = {
    success: false,
    error: "Internal server error",
  };
  res.status(500).json(response);
};

export const notFound = (_req: Request, res: Response): void => {
  const response: ApiResponse<null> = {
    success: false,
    error: "Route not found",
  };
  res.status(404).json(response);
};
