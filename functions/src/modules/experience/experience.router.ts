import { Router } from "express";
import { experienceController } from "./experience.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { bilingualEntitySchema, experienceSchema } from "../../schemas";

const router = Router();

router.get("/", experienceController.list);
router.post("/", validateBody(bilingualEntitySchema(experienceSchema)), experienceController.create);
router.put("/:id", validateBody(bilingualEntitySchema(experienceSchema)), experienceController.update);
router.delete("/:id", experienceController.remove);

export default router;
