import { Router } from "express";
import { ProgressRoutes } from "./progress.routes.ts";

export class AppRoutes {
  static get router(): Router {
    const router = Router();
    router.get("/v1/health", (_req, res) => {
      res.status(200).json({ status: "ok" });
    });
    router.use("/v1/progress", ProgressRoutes.router);
    return router;
  }
}
