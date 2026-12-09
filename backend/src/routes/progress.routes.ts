import { Router } from "express";
import { ProgressController } from "../controllers/progress.controller.ts";
import { validate } from "../middlewares/validateData.ts";
import {
  clientIdValidator,
  levelIdParamValidator,
  levelProgressValidator,
  levelResultValidator,
} from "../validators/progress.ts";

export class ProgressRoutes {
  static get router(): Router {
    const router = Router();
    const controller = new ProgressController();

    router.get("/:clientId", clientIdValidator, validate, controller.getProgress);
    router.put(
      "/:clientId/levels/:levelId",
      clientIdValidator,
      levelIdParamValidator,
      levelProgressValidator,
      validate,
      controller.upsertLevel,
    );
    router.get("/:clientId/results", clientIdValidator, validate, controller.getResults);
    router.post("/:clientId/results", clientIdValidator, levelResultValidator, validate, controller.createResult);
    router.delete("/:clientId", clientIdValidator, validate, controller.deleteProgress);

    return router;
  }
}
