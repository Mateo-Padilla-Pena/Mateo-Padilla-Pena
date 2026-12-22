import { Router } from "express";
import { personalController } from "./personal.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { bilingualEntitySchema, personalDataSchema } from "../../schemas";

const router = Router();

router.get("/", personalController.get);
router.put("/", validateBody(bilingualEntitySchema(personalDataSchema)), personalController.update);

export default router;
