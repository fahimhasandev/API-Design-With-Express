import express from "express";
import type { Application } from "express";
import { userRoute } from "../modules/users/user.route";

const app: Application = express();

//app.use() --> to add middleware
app.use(express.json()); // for json data
app.use(express.text()); // for text data
app.use(express.urlencoded({ extended: true })); //encoded && also nested data

app.use("/api/v1/users", userRoute);

// app.get("/api/v1/users", async (req: Request, res: Response) => {
//   const result = await pool.query(`SELECT * FROM users`);
//   try {
//     res.status(200).json({
//       success: true,
//       message: "Get All Users",
//       data: result.rows,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error instanceof Error ? error.message : String(error),
//       error: error,
//     });
//   }
// });

// app.get("/api/v1/users/:id", async (req: Request, res: Response) => {
//   const { id } = req.params;

//   const result = await pool.query(
//     `
//     SELECT * FROM users
//     WHERE id = $1`,
//     [id],
//   );

//   if (result.rowCount === 0) {
//     res.status(404).json({
//       success: false,
//       message: "User Not Found",
//     });
//   }

//   try {
//     res.status(200).json({
//       success: true,
//       message: "Get Single User !!",
//       data: result.rows,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error instanceof Error ? error.message : String(error),
//       error: error,
//     });
//   }
// });

// Update users

// app.put("/api/v1/users/:id", async (req: Request, res: Response) => {
//   const { id } = req.params;

//   const { name, password, age, is_Active } = req.body;

//   // COALESCE - if null is sent, it will not update with null, rather it will be old value
//   const result = await pool.query(
//     `
//     UPDATE users
//     SET
//     name = COALESCE($1, name),
//     password = COALESCE($2, password),
//     age = COALESCE($3, age),
//     is_Active = COALESCE($4, is_Active),
//     updated_at = NOW()

//     WHERE id = $5 RETURNING *`,
//     [name ?? null, password ?? null, age ?? null, is_Active ?? null, id],
//   );

//   if (result.rowCount === 0) {
//     res.status(404).json({
//       success: false,
//       message: "User Not Found",
//     });
//   }

//   try {
//     res.status(200).json({
//       success: true,
//       message: "Update Single User !!",
//       data: result.rows,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error instanceof Error ? error.message : String(error),
//       error: error,
//     });
//   }
// });

// Delete Users
// app.delete("/api/v1/users/:id", async (req: Request, res: Response) => {
//   const { id } = req.params;

//   const result = await pool.query(
//     `DELETE FROM users
//     WHERE id = $1 `,
//     [id],
//   );

//   console.log(result);

//   if (result.rowCount === 0) {
//     res.status(404).json({
//       success: false,
//       message: "User Not Found",
//     });
//   }

//   try {
//     res.status(200).json({
//       success: true,
//       message: "Update Single User !!",
//       data: result.rows,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error instanceof Error ? error.message : String(error),
//       error: error,
//     });
//   }
// });

export default app;
