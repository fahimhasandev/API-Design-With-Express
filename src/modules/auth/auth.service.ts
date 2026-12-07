import bcrypt from "bcryptjs";
import { pool } from "../../db";
import jwt from "jsonwebtoken";
import { config } from "../../config";

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  // Check if the user exist --> done
  // Check if the password match --> done
  // Check the user status --> done
  // if pass all then generate jwt token

  const { email, password } = payload;

  const user = await pool.query(
    `
    SELECT * FROM users WHERE email = $1`,
    [email],
  );

  //   console.log(user.rows[0]);

  if (user.rowCount === 0) {
    throw new Error("Invalid credentials!!");
  }

  // match password
  const matchPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!matchPassword) {
    throw new Error("Invalid credentials!!");
  }

  // Check the user status
  if (user.rows[0].is_Active) {
    throw new Error("Access denied!!");
  }

  // pass then JWT token generate
  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
  };
  const accessToken = jwt.sign(jwtPayload, config.jwtSecretKey, {
    expiresIn: "1h",
  });

  delete user.rows[0].password;

  return { accessToken, user: user.rows[0] };
};

export const authService = {
  loginUserIntoDB,
};
