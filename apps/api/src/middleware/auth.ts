import type { NextFunction, Request, Response } from "express";
import { HttpError } from "./errorHandler.js";

/**
 * Minimal bearer-token auth shim for v1.
 *
 * In production this should validate a NextAuth-issued session token or a
 * signed JWT. For v1 we accept an API key from the ADMIN_API_KEY env var so
 * the admin surface can function end-to-end without a full session system.
 */
export interface AuthenticatedRequest extends Request {
  user?: { id: string; role: "ADMIN" | "AUTHOR" };
}

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.header("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  const expected = process.env.ADMIN_API_KEY;

  if (!token || !expected || token !== expected) {
    next(new HttpError(401, "Unauthorized"));
    return;
  }

  req.user = { id: "admin", role: "ADMIN" };
  next();
}
