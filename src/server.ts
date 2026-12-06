import { config } from "./config/index.js";
import app from "./db/app.js";
import { initDB } from "./db/index.js";

const main = async () => {
  initDB();

  app.listen(config.port, () => {
    console.log(`Example app listening on port ${config.port}`);
  });
};

main();
