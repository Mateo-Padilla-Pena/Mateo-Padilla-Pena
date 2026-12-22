import { Request, Response, NextFunction } from "express";
import { auth } from "../config/firebase";
import { AppError, ErrorCodes } from "../errors/AppError";

export interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
  };
}

export async function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return next(
      new AppError(401, ErrorCodes.UNAUTHORIZED, "Missing authorization token")
    );
  }

  const token = header.slice(7).trim();
  if (!token) {
    return next(
      new AppError(401, ErrorCodes.UNAUTHORIZED, "Missing authorization token")
    );
  }

  try {
    const decoded = await auth.verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
    };
    return next();
  } catch {
    return next(
      new AppError(401, ErrorCodes.INVALID_TOKEN, "Invalid or expired token")
    );
  }
}
