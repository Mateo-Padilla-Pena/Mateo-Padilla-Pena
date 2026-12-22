import { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { AppError, ErrorCodes } from "../errors/AppError";

export function validateBody(schema: Joi.Schema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: true,
      allowUnknown: true,
    });

    if (error) {
      const shortMessage = error.details[0]?.message || "Invalid request payload";
      return next(
        new AppError(400, ErrorCodes.VALIDATION_ERROR, shortMessage)
      );
    }

    req.body = value;
    return next();
  };
}
