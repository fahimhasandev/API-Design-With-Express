import { config } from "./config/index";
import app from "./db/app";
import { initDB, pool } from "./db/index";

const main = async () => {
  await initDB();

  app.listen(config.port, () => {
    console.log(`Example app listening on port ${config.port}`);
  });
};

main().catch(async (error) => {
  console.error("Failed to start the server", error);
  process.exitCode = 1;
  await pool.end();
});
