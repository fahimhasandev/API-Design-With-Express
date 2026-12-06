import { Pool } from "pg";
import { config } from "../config/index.js";

export const pool = new Pool({
  connectionString: config.databaseUrl,
});

export const initDB = async () => {
  // NOT NULL => Constraint
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(255),
        email VARCHAR(255) NOT NULL, 
        password VARCHAR(255) NOT NULL,
        age int,

        is_Active BOOLEAN DEFAULT true,

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )`);

    console.log("Database connected");
  } catch (error) {
    console.log(error);
  }
};
