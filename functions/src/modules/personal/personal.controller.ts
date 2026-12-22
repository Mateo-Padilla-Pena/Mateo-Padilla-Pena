import { Request, Response, NextFunction } from "express";
import { personalModel } from "./personal.model";
import { synchronizeBilingualMedia } from "../../utils/mediaSync";
import { AppError, ErrorCodes } from "../../errors/AppError";

export const personalController = {
  async get(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await personalModel.get();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      res.status(200).json({ es: data.es, en: data.en });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await personalModel.get();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      const synced = synchronizeBilingualMedia(
        { ...data.content.es, personal: { ...data.es, ...req.body.es } },
        { ...data.content.en, personal: { ...data.en, ...req.body.en } },
        data.content.shared
      );

      await personalModel.save(synced.es.personal, synced.en.personal, {
        ...data.content,
        shared: synced.shared,
      });

      res.status(200).json({ es: synced.es.personal, en: synced.en.personal });
    } catch (err) {
      next(err);
    }
  },
};
