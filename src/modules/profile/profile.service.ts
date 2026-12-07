import { pool } from "../../db";

// create a profile
const createProfileIntoDB = async (payload: any) => {
  const { user_id, bio, phone, address, gender } = payload;

  const user = await pool.query(
    `
    SELECT * FROM users
    WHERE id = $1`,
    [user_id],
  );

  if (user.rowCount === 0) {
    throw new Error("User not exist in the database!!");
  }

  const result = await pool.query(
    `INSERT INTO profiles( user_id, bio, phone, address, gender )
     VALUES($1, $2, $3, $4, $5) RETURNING *`,
    [user_id, bio, phone, address, gender],
  );

  return result;
};
const getProfileIntoDB = async (req: Request, res: Response) => {};
const getProfileByIDIntoDB = async (req: Request, res: Response) => {};
const updateProfileIntoDB = async (req: Request, res: Response) => {};
const deleteProfileIntoDB = async (req: Request, res: Response) => {};

export const profileService = {
  createProfileIntoDB,
  getProfileIntoDB,
  getProfileByIDIntoDB,
  updateProfileIntoDB,
  deleteProfileIntoDB,
};
