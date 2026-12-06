import express from "express";
import type { Application, Request, Response } from "express";
import { config } from "./config/index.js";
import { initDB, pool } from "./db/index.js";

const app: Application = express();
const port = 3000;

app.use(express.json()); // for json data
app.use(express.text()); // for text data
app.use(express.urlencoded({ extended: true })); //encoded && also nested data

initDB();

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "PH",
  });
});

app.get("/api/v1/users", async (req: Request, res: Response) => {
  const result = await pool.query(`SELECT * FROM users`);
  try {
    res.status(200).json({
      success: true,
      message: "Get All Users",
      data: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : String(error),
      error: error,
    });
  }
});

app.get("/api/v1/users/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await pool.query(
    `
    SELECT * FROM users
    WHERE id = $1`,
    [id],
  );

  if (result.rowCount === 0) {
    res.status(404).json({
      success: false,
      message: "User Not Found",
    });
  }

  try {
    res.status(200).json({
      success: true,
      message: "Get Single User !!",
      data: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : String(error),
      error: error,
    });
  }
});

// Update users
app.put("/api/v1/users/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  const { name, password, age, is_Active } = req.body;

  // COALESCE - if null is sent, it will not update with null, rather it will be old value
  const result = await pool.query(
    `
    UPDATE users
    SET
    name = COALESCE($1, name),
    password = COALESCE($2, password),
    age = COALESCE($3, age),
    is_Active = COALESCE($4, is_Active),
    updated_at = NOW()
    
    WHERE id = $5 RETURNING *`,
    [name ?? null, password ?? null, age ?? null, is_Active ?? null, id],
  );

  if (result.rowCount === 0) {
    res.status(404).json({
      success: false,
      message: "User Not Found",
    });
  }

  try {
    res.status(200).json({
      success: true,
      message: "Update Single User !!",
      data: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : String(error),
      error: error,
    });
  }
});

// Delete Users
app.delete("/api/v1/users/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await pool.query(
    `DELETE FROM users
    WHERE id = $1 `,
    [id],
  );

  console.log(result);

  if (result.rowCount === 0) {
    res.status(404).json({
      success: false,
      message: "User Not Found",
    });
  }

  try {
    res.status(200).json({
      success: true,
      message: "Update Single User !!",
      data: result.rows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : String(error),
      error: error,
    });
  }
});

app.post("/api/v1/users", async (req: Request, res: Response) => {
  const { name, email, age, password } = req.body;

  // Have to insert in database
  const result = await pool.query(
    `INSERT INTO users(name, email, password, age)
     VALUES($1, $2, $3, $4) RETURNING *`,
    [name, email, password, age],
  );

  res.status(200).json({
    success: true,
    message: "This is root route",
    data: result.rows[0],
  });
});

app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`);
});
