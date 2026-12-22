import { Router } from "express";
import { storageController } from "./storage.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { storageUploadSchema, storageDeleteSchema } from "../../schemas";

const router = Router();

router.post("/profile-photo", validateBody(storageUploadSchema), storageController.uploadProfilePhoto);
router.post("/projects/:projectId/image", validateBody(storageUploadSchema), storageController.uploadProjectImage);
router.post("/certificates/:certificateId/image", validateBody(storageUploadSchema), storageController.uploadCertificateImage);
router.post("/certificates/:certificateId/document", validateBody(storageUploadSchema), storageController.uploadCertificateDocument);
router.post("/clients/:clientId/logo", validateBody(storageUploadSchema), storageController.uploadClientLogo);
router.delete("/", validateBody(storageDeleteSchema), storageController.deleteFile);

export default router;
