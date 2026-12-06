import { Router } from "express";

import { userController } from "./user.controller";
const router: Router = Router();

// /api/v
router
  .post("/", userController.createUser)
  .get("/", userController.getAllUsers)
  .get("/:id", userController.getUserByID)
  .put("/:id", userController.updateUserByID)
  .delete("/:id", userController.deleteUserByID);

export const userRoute = router;
