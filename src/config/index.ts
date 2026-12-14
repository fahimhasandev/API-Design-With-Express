import dotenv from "dotenv";
import path from "node:path";
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export const config = {
  port: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL as string,
  JWT_ACCESS_TOKEN_SECRET_KEY: process.env
    .JWT_ACCESS_TOKEN_SECRET_KEY as string,
  JWT_REFRESH_TOKEN_SECRET_KEY: process.env
    .JWT_REFRESH_TOKEN_SECRET_KEY as string,
};
