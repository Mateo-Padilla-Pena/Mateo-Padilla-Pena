import { Router } from "express";
import { coursesController } from "./courses.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { bilingualEntitySchema, courseSchema } from "../../schemas";

const router = Router();

router.get("/", coursesController.list);
router.post("/", validateBody(bilingualEntitySchema(courseSchema)), coursesController.create);
router.put("/:id", validateBody(bilingualEntitySchema(courseSchema)), coursesController.update);
router.delete("/:id", coursesController.remove);

export default router;
