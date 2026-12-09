import { Model, DataTypes } from "sequelize";
import sequelizeConnection from "../conf/sequelize.connection.ts";

const sequelize = sequelizeConnection.getSequelize();

//Progress of one level for one browser, keyed by the anonymous clientId the frontend generates.
export interface ILevelProgress extends Model {
  id: number;
  clientId: string;
  levelId: string;
  lessonsDone: number;
  run: unknown[];
  theoryTimeMs: number;
  completions: number;
  bestScore: number | null;
  lastRun: Record<string, unknown> | null;
  //Time of the last change as reported by the browser; the newer value wins when two devices conflict.
  clientUpdatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LevelProgress = sequelize.define<ILevelProgress>(
  "LevelProgress",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    clientId: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    levelId: {
      type: DataTypes.STRING(8),
      allowNull: false,
    },
    lessonsDone: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    run: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    theoryTimeMs: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    completions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    bestScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    lastRun: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    clientUpdatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    tableName: "level_progress",
    indexes: [{ unique: true, fields: ["clientId", "levelId"] }],
  },
);

export default LevelProgress;
