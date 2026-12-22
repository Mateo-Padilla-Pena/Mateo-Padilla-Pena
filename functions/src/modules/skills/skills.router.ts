import { Router } from "express";
import { skillsController } from "./skills.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { bilingualEntitySchema, skillsSchema } from "../../schemas";

const router = Router();

router.get("/", skillsController.get);
router.put("/", validateBody(bilingualEntitySchema(skillsSchema)), skillsController.update);

export default router;
