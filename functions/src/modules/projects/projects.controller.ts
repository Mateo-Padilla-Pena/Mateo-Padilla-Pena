import { Request, Response, NextFunction } from "express";
import { projectsModel } from "./projects.model";
import { generateUlid, isValidUlid } from "../../utils/ulid";
import { synchronizeBilingualMedia } from "../../utils/mediaSync";
import { AppError, ErrorCodes } from "../../errors/AppError";

export const projectsController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await projectsModel.findAll();
      if (!data) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      }
      res.status(200).json({ es: data.es, en: data.en });
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await projectsModel.findAll();
      if (!data) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      }

      const id = generateUlid();
      const newEs = { ...req.body.es, id };
      const newEn = { ...req.body.en, id };

      const synced = synchronizeBilingualMedia(
        { ...data.content.es, projects: [newEs, ...data.es] },
        { ...data.content.en, projects: [newEn, ...data.en] },
        data.content.shared
      );

      await projectsModel.save(synced.es.projects, synced.en.projects, {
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
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Invalid project ULID"));
      }

      const data = await projectsModel.findAll();
      if (!data) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      }

      const exists = data.es.some((p) => p.id === id);
      if (!exists) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Project not found"));
      }

      const updatedEs = data.es.map((p) => (p.id === id ? { ...p, ...req.body.es, id } : p));
      const updatedEn = data.en.map((p) => (p.id === id ? { ...p, ...req.body.en, id } : p));

      const synced = synchronizeBilingualMedia(
        { ...data.content.es, projects: updatedEs },
        { ...data.content.en, projects: updatedEn },
        data.content.shared
      );

      await projectsModel.save(synced.es.projects, synced.en.projects, {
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
      const data = await projectsModel.findAll();
      if (!data) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      }

      const exists = data.es.some((p) => p.id === id);
      if (!exists) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Project not found"));
      }

      const filteredEs = data.es.filter((p) => p.id !== id);
      const filteredEn = data.en.filter((p) => p.id !== id);

      await projectsModel.save(filteredEs, filteredEn, data.content);
      res.status(200).json({ deleted: true, id });
    } catch (err) {
      next(err);
    }
  },

  async reorder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { index, direction } = req.body;
      const data = await projectsModel.findAll();
      if (!data) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      }

      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= data.es.length) {
        return next(new AppError(400, ErrorCodes.BAD_REQUEST, "Index out of bounds"));
      }

      const swap = (list: Record<string, any>[]) => {
        const cloned = [...list];
        const tmp = cloned[index];
        cloned[index] = cloned[targetIndex];
        cloned[targetIndex] = tmp;
        return cloned;
      };

      const reorderedEs = swap(data.es);
      const reorderedEn = swap(data.en);

      await projectsModel.save(reorderedEs, reorderedEn, data.content);
      res.status(200).json({ es: reorderedEs, en: reorderedEn });
    } catch (err) {
      next(err);
    }
  },
};
