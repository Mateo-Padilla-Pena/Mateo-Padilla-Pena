import express from "express";
import cors from "cors";
import { requireAuth } from "./middlewares/auth.middleware";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import portfolioRouter from "./modules/portfolio/portfolio.router";
import projectsRouter from "./modules/projects/projects.router";
import experienceRouter from "./modules/experience/experience.router";
import certificatesRouter from "./modules/certificates/certificates.router";
import coursesRouter from "./modules/courses/courses.router";
import languagesRouter from "./modules/languages/languages.router";
import personalRouter from "./modules/personal/personal.router";
import skillsRouter from "./modules/skills/skills.router";
import storageRouter from "./modules/storage/storage.router";
import clientsRouter from "./modules/clients/clients.router";

const app = express();

app.use(cors({ origin: true }));
app.use(express.json({ limit: "15mb" }));

// Closed API: every endpoint requires a valid Firebase Auth Bearer token
app.use(requireAuth);

app.use("/api/portfolio", portfolioRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/experience", experienceRouter);
app.use("/api/certificates", certificatesRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/languages", languagesRouter);
app.use("/api/personal", personalRouter);
app.use("/api/skills", skillsRouter);
app.use("/api/storage", storageRouter);
app.use("/api/clients", clientsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
