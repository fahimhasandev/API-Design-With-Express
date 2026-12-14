import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "../config";
import { pool } from "../db";
import type { Role } from "../types";

export const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log(roles);
      // 1. Check if the token exists
      const token = req.headers.authorization;

      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized Access",
        });
      }
      // 2. varify token - decode
      const decodeToken = jwt.verify(
        token as string,
        config.jwtSecretKey,
      ) as JwtPayload;

      console.log(decodeToken);
      //   {
      //   id: 4,
      //   name: 'Joe Hasan',
      //   email: 'joe@gmail.com',
      //   iat: 1797094572,
      //   exp: 1797098172
      // }

      //* 3. need to check if the email are in database/exist

      /**
       * Description placeholder
       * they don't know if they have email in the docodeToken or not
       * So we have to make the decode as JwtPayload
       */

      const user = await pool.query(
        `
    SELECT * FROM users WHERE email = $1`,
        [decodeToken.email],
      );
      // console.log(user.rows[0]);

      //* is the user status active?
      if (user.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
      if (user.rows[0].is_active) {
        return res.status(403).json({
          success: false,
          message: "Forbidden!!",
        });
      }

      if (roles.length && roles.includes(user.rows[0])) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized access!!",
        });
      }
      // get does have body which is undefined. So we want to add value to body: undefined --> body: {}. We are going to set req.user = decode. But req.user does not exist

      // express request type --- where? express typescript namespace
      req.user = decodeToken;

      next();
    } catch (error) {
      next(error);
    }
  };
};
