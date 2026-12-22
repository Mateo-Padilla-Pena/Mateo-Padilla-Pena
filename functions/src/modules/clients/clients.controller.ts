import { Request, Response, NextFunction } from "express";
import { clientsModel } from "./clients.model";
import { generateUlid, isValidUlid } from "../../utils/ulid";
import { AppError, ErrorCodes } from "../../errors/AppError";

export const clientsController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await clientsModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));
      res.status(200).json({ clients: data.clients });
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await clientsModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      const id = generateUlid();
      const newClient = {
        id,
        name: req.body.name,
        logo: req.body.logo || "",
        website: req.body.website || "",
      };

      await clientsModel.save([newClient, ...data.clients], data.content);
      res.status(201).json(newClient);
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      if (!isValidUlid(id)) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Invalid client ULID"));
      }

      const data = await clientsModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      if (!data.clients.some((c) => c.id === id)) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Client not found"));
      }

      const updated = data.clients.map((c) =>
        c.id === id
          ? {
              ...c,
              name: req.body.name,
              logo: req.body.logo ?? c.logo ?? "",
              website: req.body.website ?? c.website ?? "",
              id,
            }
          : c
      );

      await clientsModel.save(updated, data.content);
      res.status(200).json({ id, ...req.body });
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const data = await clientsModel.findAll();
      if (!data) return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Portfolio not found"));

      if (!data.clients.some((c) => c.id === id)) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "Client not found"));
      }

      await clientsModel.save(
        data.clients.filter((c) => c.id !== id),
        data.content
      );
      res.status(200).json({ deleted: true, id });
    } catch (err) {
      next(err);
    }
  },
};
