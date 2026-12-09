import { Model, DataTypes } from "sequelize";
import sequelizeConnection from "../conf/sequelize.connection.ts";

const sequelize = sequelizeConnection.getSequelize();

//Run history: one row per finished level, with its score, attempts and time.
export interface ILevelResult extends Model {
  id: number;
  clientId: string;
  levelId: string;
  score: number;
  correct: number;
  errors: number;
  firstTry: number;
  total: number;
  timeMs: number;
  results: unknown[];
  finishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LevelResult = sequelize.define<ILevelResult>(
  "LevelResult",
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
    score: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    correct: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    errors: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    firstTry: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    total: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    timeMs: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    results: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    finishedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    tableName: "level_results",
    indexes: [{ fields: ["clientId"] }],
  },
);

export default LevelResult;
