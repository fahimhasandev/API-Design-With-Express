import type { Request, Response } from "express";
import { profileService } from "./profile.service";

const createProfile = async (req: Request, res: Response) => {
  const result = await profileService.createProfileIntoDB(req.body);

  try {
    res.status(200).json({
      success: true,
      message: "Profile Created Successfully!",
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

//  Get All Profiles
const getProfile = async (req: Request, res: Response) => {
  const result = await userService.getAllUserFromDB();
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
};
const getProfileByID = async (req: Request, res: Response) => {
  const result = await userService.getAllUserFromDB();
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
};
const updateProfile = async (req: Request, res: Response) => {
  const result = await userService.getAllUserFromDB();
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
};
const deleteProfile = async (req: Request, res: Response) => {
  const result = await userService.getAllUserFromDB();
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
};

export const profileController = {
  createProfile,
  getProfile,
  getProfileByID,
  updateProfile,
  deleteProfile,
};
