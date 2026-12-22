import { Request, Response, NextFunction } from "express";
import { certificatesModel } from "./certificates.model";
import { generateUlid, isValidUlid } from "../../utils/ulid";
import { synchronizeBilingualMedia } from "../../utils/mediaSync";
import { AppError, ErrorCodes } from "../../errors/AppError";

export const certificatesController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await certificatesModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      res.status(200).json({ es: data.es, en: data.en });
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await certificatesModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      const id = generateUlid();
      const newEs = { ...req.body.es, id };
      const newEn = { ...req.body.en, id };

      const synced = synchronizeBilingualMedia(
        { ...data.content.es, certifications: [newEs, ...data.es] },
        { ...data.content.en, certifications: [newEn, ...data.en] },
        data.content.shared
      );

      await certificatesModel.save(synced.es.certifications, synced.en.certifications, {
        ...data.content,
        shared: synced.shared,
      });

      res.status(201).json({ id, es: newEs, en: newEn });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      if (!isValidUlid(id)) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Invalid certificate ULID"));
      }

      const data = await certificatesModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      if (!data.es.some((item) => item.id === id)) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Certificate not found"));
      }

      const updatedEs = data.es.map((item) => (item.id === id ? { ...item, ...req.body.es, id } : item));
      const updatedEn = data.en.map((item) => (item.id === id ? { ...item, ...req.body.en, id } : item));

      const synced = synchronizeBilingualMedia(
        { ...data.content.es, certifications: updatedEs },
        { ...data.content.en, certifications: updatedEn },
        data.content.shared
      );

      await certificatesModel.save(synced.es.certifications, synced.en.certifications, {
        ...data.content,
        shared: synced.shared,
      });

      res.status(200).json({ id, es: req.body.es, en: req.body.en });
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const data = await certificatesModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      if (!data.es.some((item) => item.id === id)) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Certificate not found"));
      }

      await certificatesModel.save(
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
