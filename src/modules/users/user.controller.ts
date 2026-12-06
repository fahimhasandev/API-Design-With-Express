import type { Request, Response } from "express";
import { userService } from "./user.service";

const createUser = async (req: Request, res: Response) => {
  try {
    // Have to insert in database
    const result = await userService.createUserIntoDB(req.body);

    res.status(200).json({
      success: true,
      message: "User Created successfully",
      data: result.rows[0],
    });
  } catch (error) {}
};

export const userController = {
  createUser,
};
