import { Router } from "express";
import { portfolioController } from "./portfolio.controller";
import { validateBody } from "../../middlewares/validate.middleware";
import { bilingualPortfolioSchema } from "../../schemas";

const router = Router();

router.get("/", portfolioController.getPortfolio);
router.put("/", validateBody(bilingualPortfolioSchema), portfolioController.savePortfolio);
router.post("/migrate", validateBody(bilingualPortfolioSchema), portfolioController.migratePortfolio);

export default router;
