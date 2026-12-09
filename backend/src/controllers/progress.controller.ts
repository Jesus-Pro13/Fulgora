import type { Request, Response } from "express";
import { LevelProgress, LevelResult } from "../models/index.ts";
import type { ILevelProgress } from "../models/LevelProgress.ts";

type ClientParams = { clientId: string };
type LevelParams = { clientId: string; levelId: string };

//Maps a database row to the LevelProgress shape the frontend stores in localStorage.
const toDto = (p: ILevelProgress) => ({
  levelId: p.levelId,
  lessonsDone: p.lessonsDone,
  run: p.run,
  theoryTimeMs: p.theoryTimeMs,
  completions: p.completions,
  bestScore: p.bestScore,
  lastRun: p.lastRun,
  updatedAt: new Date(p.clientUpdatedAt).toISOString(),
});

export class ProgressController {
  //GET /progress/:clientId returns the saved progress of every level for one browser.
  public async getProgress(req: Request<ClientParams>, res: Response) {
    try {
      const rows = await LevelProgress.findAll({
        where: { clientId: req.params.clientId },
        order: [["levelId", "ASC"]],
      });
      res.status(200).json({ data: rows.map(toDto) });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "internal server error" });
    }
  }

  //PUT /progress/:clientId/levels/:levelId creates or updates one level.
  //When the stored row has a newer clientUpdatedAt, the stored row wins and is returned unchanged.
  public async upsertLevel(req: Request<LevelParams>, res: Response) {
    try {
      const { clientId, levelId } = req.params;
      const incomingDate = new Date(req.body.updatedAt);
      const values = {
        lessonsDone: req.body.lessonsDone,
        run: req.body.run,
        theoryTimeMs: req.body.theoryTimeMs ?? 0,
        completions: req.body.completions,
        bestScore: req.body.bestScore ?? null,
        lastRun: req.body.lastRun ?? null,
        clientUpdatedAt: incomingDate,
      };

      const existing = await LevelProgress.findOne({ where: { clientId, levelId } });
      if (!existing) {
        const created = await LevelProgress.create({ clientId, levelId, ...values });
        return res.status(200).json({ message: "progress saved", data: toDto(created) });
      }
      if (new Date(existing.clientUpdatedAt).getTime() > incomingDate.getTime()) {
        return res.status(200).json({ message: "server has newer progress", data: toDto(existing) });
      }
      existing.set(values);
      await existing.save();
      res.status(200).json({ message: "progress saved", data: toDto(existing) });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "internal server error" });
    }
  }

  //POST /progress/:clientId/results stores the summary of a finished level run.
  public async createResult(req: Request<ClientParams>, res: Response) {
    try {
      const result = await LevelResult.create({
        clientId: req.params.clientId,
        levelId: req.body.levelId,
        score: req.body.score,
        correct: req.body.correct,
        errors: req.body.errors,
        firstTry: req.body.firstTry,
        total: req.body.total,
        timeMs: req.body.timeMs,
        results: req.body.results,
        finishedAt: new Date(req.body.finishedAt),
      });
      res.status(201).json({ message: "result saved", data: result });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "internal server error" });
    }
  }

  //GET /progress/:clientId/results lists every finished run of that browser, newest first.
  public async getResults(req: Request<ClientParams>, res: Response) {
    try {
      const results = await LevelResult.findAll({
        where: { clientId: req.params.clientId },
        order: [["finishedAt", "DESC"]],
        limit: 100,
      });
      res.status(200).json({ data: results });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "internal server error" });
    }
  }

  //DELETE /progress/:clientId removes the progress and run history of that browser.
  public async deleteProgress(req: Request<ClientParams>, res: Response) {
    try {
      const where = { clientId: req.params.clientId };
      await LevelProgress.destroy({ where });
      await LevelResult.destroy({ where });
      res.status(200).json({ message: "progress deleted" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "internal server error" });
    }
  }
}
