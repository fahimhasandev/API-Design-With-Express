import { config } from "./config/index";
import app from "./db/app";
import { initDB } from "./db/index";

const main = async () => {
  initDB();

  app.listen(config.port, () => {
    console.log(`Example app listening on port ${config.port}`);
  });
};

main();
