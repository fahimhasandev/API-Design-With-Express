import type { Request, Response } from "express";
import { userService } from "./user.service";

// Create User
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

//  Get ALL Users
const getAllUsers = async (req: Request, res: Response) => {
  console.log("From Controller", req.user);
  try {
    const result = await userService.getAllUserFromDB();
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
};

// Get User By ID
const getUserByID = async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await userService.getUserByIDFromDB(id);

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
};

const updateUserByID = async (req: Request, res: Response) => {
  const { id } = req.params;

  // COALESCE - if null is sent, it will not update with null, rather it will be old value
  const result = await userService.updateUserByIDFromBD(req.body, id);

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
};

const deleteUserByID = async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await userService.deleteUserByIdFromDB(id);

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
};

export const userController = {
  createUser,
  getAllUsers,
  getUserByID,
  updateUserByID,
  deleteUserByID,
};
