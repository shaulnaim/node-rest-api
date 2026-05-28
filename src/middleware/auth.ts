import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JwtPayload, ApiResponse } from "../types";

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    const response: ApiResponse<null> = {
      success: false,
      error: "Access denied. No token provided.",
    };
    res.status(401).json(response);
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev-secret") as JwtPayload;
    req.user = decoded;
    next();
  } catch {
    const response: ApiResponse<null> = {
      success: false,
      error: "Invalid or expired token.",
    };
    res.status(401).json(response);
  }
};

export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      const response: ApiResponse<null> = {
        success: false,
        error: "Forbidden. Insufficient permissions.",
      };
      res.status(403).json(response);
      return;
    }
    next();
  };
};
