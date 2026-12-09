import { body, param } from "express-validator";

const LEVEL_IDS = ["n1", "n2", "n3", "n4", "n5", "n6"];

export const clientIdValidator = [
  param("clientId")
    .isString()
    .isLength({ min: 8, max: 64 })
    .matches(/^[A-Za-z0-9-]+$/)
    .withMessage("clientId inválido"),
];

export const levelIdParamValidator = [
  param("levelId").isIn(LEVEL_IDS).withMessage("levelId debe ser n1 … n6"),
];

export const levelProgressValidator = [
  body("lessonsDone").isInt({ min: 0, max: 5 }).withMessage("lessonsDone debe estar entre 0 y 5"),
  body("run").isArray({ max: 4 }).withMessage("run debe ser un arreglo de resultados"),
  body("run.*.exerciseId").isString().isLength({ max: 16 }),
  body("run.*.attempts").isInt({ min: 0, max: 3 }),
  body("run.*.correct").isBoolean(),
  body("run.*.points").isInt({ min: 0, max: 25 }),
  body("theoryTimeMs").optional().isInt({ min: 0 }),
  body("completions").isInt({ min: 0 }),
  body("bestScore").optional({ values: "null" }).isInt({ min: 0, max: 100 }),
  body("lastRun").optional({ values: "null" }).isObject(),
  body("updatedAt").isISO8601().withMessage("updatedAt debe ser una fecha ISO 8601"),
];

export const levelResultValidator = [
  body("levelId").isIn(LEVEL_IDS),
  body("score").isInt({ min: 0, max: 100 }),
  body("correct").isInt({ min: 0, max: 4 }),
  body("errors").isInt({ min: 0 }),
  body("firstTry").isInt({ min: 0, max: 4 }),
  body("total").isInt({ min: 1, max: 4 }),
  body("timeMs").isInt({ min: 0 }),
  body("results").isArray({ max: 4 }),
  body("finishedAt").isISO8601(),
];
