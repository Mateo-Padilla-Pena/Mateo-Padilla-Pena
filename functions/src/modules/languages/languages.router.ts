import { Router } from "express";
import { languagesController } from "./languages.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { bilingualEntitySchema, languageSchema } from "../../schemas";

const router = Router();

router.get("/", languagesController.list);
router.post("/", validateBody(bilingualEntitySchema(languageSchema)), languagesController.create);
router.put("/:id", validateBody(bilingualEntitySchema(languageSchema)), languagesController.update);
router.delete("/:id", languagesController.remove);

export default router;
