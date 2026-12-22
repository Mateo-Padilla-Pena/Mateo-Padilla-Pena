import { Request, Response, NextFunction } from "express";
import { storageModel } from "./storage.model";
import { AppError, ErrorCodes } from "../../errors/AppError";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10MB

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function decodeBase64(fileBase64: string): Buffer {
  const cleaned = fileBase64.includes(",") ? fileBase64.split(",")[1] : fileBase64;
  return Buffer.from(cleaned, "base64");
}

export const storageController = {
  async uploadProfilePhoto(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { fileName, contentType, fileBase64 } = req.body;
      if (!contentType.startsWith("image/")) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Only image files are allowed"));
      }

      const buffer = decodeBase64(fileBase64);
      if (buffer.length > MAX_IMAGE_BYTES) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Image exceeds 5MB limit"));
      }

      const filePath = `profilePhoto/${Date.now()}_${sanitizeFileName(fileName)}`;
      const result = await storageModel.uploadFile(filePath, buffer, contentType);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async uploadProjectImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { projectId } = req.params;
      const { fileName, contentType, fileBase64 } = req.body;

      if (!contentType.startsWith("image/")) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Only image files are allowed"));
      }

      const buffer = decodeBase64(fileBase64);
      if (buffer.length > MAX_IMAGE_BYTES) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Image exceeds 5MB limit"));
      }

      const filePath = `projects/${projectId}/images/${Date.now()}_${sanitizeFileName(fileName)}`;
      const result = await storageModel.uploadFile(filePath, buffer, contentType);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async uploadCertificateImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { certificateId } = req.params;
      const { fileName, contentType, fileBase64 } = req.body;

      if (!contentType.startsWith("image/")) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Only image files are allowed"));
      }

      const buffer = decodeBase64(fileBase64);
      if (buffer.length > MAX_IMAGE_BYTES) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Image exceeds 5MB limit"));
      }

      const filePath = `certificates/${certificateId}/image/${Date.now()}_${sanitizeFileName(fileName)}`;
      const result = await storageModel.uploadFile(filePath, buffer, contentType);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async uploadCertificateDocument(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { certificateId } = req.params;
      const { fileName, contentType, fileBase64 } = req.body;

      const allowed = contentType === "application/pdf" || contentType.startsWith("image/");
      if (!allowed) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Only PDF or image files are allowed"));
      }

      const buffer = decodeBase64(fileBase64);
      if (buffer.length > MAX_DOCUMENT_BYTES) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Document exceeds 10MB limit"));
      }

      const filePath = `certificates/${certificateId}/document/${Date.now()}_${sanitizeFileName(fileName)}`;
      const result = await storageModel.uploadFile(filePath, buffer, contentType);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async uploadClientLogo(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { clientId } = req.params;
      const { fileName, contentType, fileBase64 } = req.body;

      if (!contentType.startsWith("image/")) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Only image files are allowed"));
      }

      const buffer = decodeBase64(fileBase64);
      if (buffer.length > MAX_IMAGE_BYTES) {
        return next(new AppError(400, ErrorCodes.VALIDATION_ERROR, "Image exceeds 5MB limit"));
      }

      const filePath = `clients/${clientId}/logo/${Date.now()}_${sanitizeFileName(fileName)}`;
      const result = await storageModel.uploadFile(filePath, buffer, contentType);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async deleteFile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { path } = req.body;
      const deleted = await storageModel.deleteFile(path);
      if (!deleted) {
        return next(new AppError(404, ErrorCodes.RESOURCE_NOT_FOUND, "File not found"));
      }
      res.status(200).json({ deleted: true, path });
    } catch (err) {
      next(err);
    }
  },
};
