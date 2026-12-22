import { Request, Response, NextFunction } from "express";
import { skillsModel } from "./skills.model";
import { AppError, ErrorCodes } from "../../errors/AppError";

export const skillsController = {
  async get(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await skillsModel.get();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      res.status(200).json({ es: data.es, en: data.en });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await skillsModel.get();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      await skillsModel.save(req.body.es, req.body.en, data.content);
      res.status(200).json({ es: req.body.es, en: req.body.en });
    } catch (err) {
      next(err);
    }
  },
};
