import { Server } from "./server.ts";
import sequelizeConnection from "./conf/sequelize.connection.ts";
import dotenv from "dotenv";
import { AppRoutes } from "./routes/index.ts";
import "./models/index.ts"; //Importing the models registers them with Sequelize before sync() creates the tables.
dotenv.config();

const port = Number(process.env.PORT ?? 3000);
const origin = String(process.env.ALLOW_ORIGIN ?? "http://localhost:5173");

async function main() {
  try {
    await sequelizeConnection.connect();
    const server = new Server({ port, routes: AppRoutes.router, origin });
    server.start();
  } catch (e) {
    console.log(e);
    process.exit(1);
  }
}

main();
