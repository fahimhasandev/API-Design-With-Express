import { pool } from "../../db";
import type { IUser } from "./user.interface";
import bcrypt from "bcryptjs";

// Create A User
const createUserIntoDB = async (payload: IUser) => {
  const { name, email, password, age, role } = payload;

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users(name, email, password, age, role)
         VALUES($1, $2, $3, $4, COALESCE($5, 'user')) RETURNING *`,
    [name, email, hashPassword, age, role],
  );

  // delet from
  delete result.rows[0].password;

  return result;
};

const getAllUserFromDB = async () => {
  const result = await pool.query(`SELECT * FROM users`);
  return result;
};

const getUserByIDFromDB = async (payload: any) => {
  const id = payload;

  const result = await pool.query(
    `
    SELECT * FROM users
    WHERE id = $1`,
    [id],
  );

  return result;
};

const updateUserByIDFromBD = async (payload: any, id: string) => {
  const { name, password, age, is_Active } = payload;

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

  return result;
};

const deleteUserByIdFromDB = async (payload: any) => {
  const id = payload;
  const result = await pool.query(
    `DELETE FROM users
    WHERE id = $1 `,
    [id],
  );

  return result;
};

export const userService = {
  createUserIntoDB,
  getAllUserFromDB,
  getUserByIDFromDB,
  updateUserByIDFromBD,
  deleteUserByIdFromDB,
};
