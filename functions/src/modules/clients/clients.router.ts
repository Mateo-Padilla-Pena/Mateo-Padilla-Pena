import { Router } from "express";
import { clientsController } from "./clients.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { clientSchema } from "../../schemas";

const router = Router();

router.get("/", clientsController.list);
router.post("/", validateBody(clientSchema), clientsController.create);
router.put("/:id", validateBody(clientSchema), clientsController.update);
router.delete("/:id", clientsController.remove);

export default router;
