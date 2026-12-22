import { Router } from "express";
import { projectsController } from "./projects.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { bilingualEntitySchema, projectSchema, reorderSchema } from "../../schemas";

const router = Router();

router.get("/", projectsController.list);
router.post("/", validateBody(bilingualEntitySchema(projectSchema)), projectsController.create);
router.patch("/reorder", validateBody(reorderSchema), projectsController.reorder);
router.put("/:id", validateBody(bilingualEntitySchema(projectSchema)), projectsController.update);
router.delete("/:id", projectsController.remove);

export default router;
