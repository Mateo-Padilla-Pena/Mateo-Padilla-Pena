import { onRequest } from "firebase-functions/v2/https";
import type { Express } from "express";

let cachedApp: Express | null = null;

export const api = onRequest(
  {
    region: "us-central1",
    maxInstances: 10,
  },
  async (req, res) => {
    if (!cachedApp) {
      const mod = await import("./app");
      cachedApp = mod.default;
    }
    return cachedApp(req, res);
  }
);
