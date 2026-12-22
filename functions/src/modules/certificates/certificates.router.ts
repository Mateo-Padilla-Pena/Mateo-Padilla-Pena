import { Router } from "express";
import { certificatesController } from "./certificates.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { bilingualEntitySchema, certificateSchema } from "../../schemas";

const router = Router();

router.get("/", certificatesController.list);
router.post("/", validateBody(bilingualEntitySchema(certificateSchema)), certificatesController.create);
router.put("/:id", validateBody(bilingualEntitySchema(certificateSchema)), certificatesController.update);
router.delete("/:id", certificatesController.remove);

export default router;
