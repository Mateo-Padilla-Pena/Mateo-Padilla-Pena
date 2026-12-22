import { Request, Response, NextFunction } from "express";
import { portfolioModel } from "./portfolio.model";
import { synchronizeBilingualMedia } from "../../utils/mediaSync";
import { AppError, ErrorCodes } from "../../errors/AppError";

export const portfolioController = {
  async getPortfolio(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const content = await portfolioModel.getContent();
      if (!content) {
        return next(
          new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio content not found")
        );
      }

      const synced = synchronizeBilingualMedia(content.es, content.en, content.shared);
      res.status(200).json({
        es: synced.es,
        en: synced.en,
        shared: synced.shared,
        updatedAt: content.updatedAt,
      });
    } catch (err) {
      next(err);
    }
  },

  async savePortfolio(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { es, en, shared } = req.body;
      const synced = synchronizeBilingualMedia(es, en, shared);
      const saved = await portfolioModel.saveAll({
        es: synced.es,
        en: synced.en,
        shared: synced.shared,
      });

      res.status(200).json(saved);
    } catch (err) {
      next(err);
    }
  },

  async migratePortfolio(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { es, en, shared } = req.body;
      const synced = synchronizeBilingualMedia(es, en, shared);
      const saved = await portfolioModel.saveAll({
        es: synced.es,
        en: synced.en,
        shared: synced.shared,
      });

      res.status(200).json(saved);
    } catch (err) {
      next(err);
    }
  },
};
