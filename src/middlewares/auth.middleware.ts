import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";
import createError from "http-errors";

const JWT_SECRET = process.env.JWT_SECRET || "pos-super-secret-key-change-in-production";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    name?: string | null;
  };
}

export function authenticateJWT(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(createError(401, "Access token missing or invalid"));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthenticatedRequest["user"];
    req.user = decoded;
    next();
  } catch (error) {
    return next(createError(403, "Access token expired or invalid"));
  }
}

export function requireRole(roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(createError(401, "Unauthorized"));
    }

    if (!roles.includes(req.user.role)) {
      return next(createError(403, "Forbidden: Insufficient privileges"));
    }

    next();
  };
}
