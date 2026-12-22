import { Request, Response, NextFunction } from "express";
import { experienceModel } from "./experience.model";
import { generateUlid, isValidUlid } from "../../utils/ulid";
import { AppError, ErrorCodes } from "../../errors/AppError";

export const experienceController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await experienceModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      res.status(200).json({ es: data.es, en: data.en });
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await experienceModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      const id = generateUlid();
      const newEs = { ...req.body.es, id };
      const newEn = { ...req.body.en, id };

      await experienceModel.save([newEs, ...data.es], [newEn, ...data.en], data.content);
      res.status(201).json({ id, es: newEs, en: newEn });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      if (!isValidUlid(id)) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Invalid experience ULID"));
      }

      const data = await experienceModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      if (!data.es.some((item) => item.id === id)) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Experience not found"));
      }

      const updatedEs = data.es.map((item) => (item.id === id ? { ...item, ...req.body.es, id } : item));
      const updatedEn = data.en.map((item) => (item.id === id ? { ...item, ...req.body.en, id } : item));

      await experienceModel.save(updatedEs, updatedEn, data.content);
      res.status(200).json({ id, es: req.body.es, en: req.body.en });
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const data = await experienceModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      if (!data.es.some((item) => item.id === id)) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Experience not found"));
      }

      await experienceModel.save(
        data.es.filter((item) => item.id !== id),
        data.en.filter((item) => item.id !== id),
        data.content
      );
      res.status(200).json({ deleted: true, id });
    } catch (err) {
      next(err);
    }
  },
};
