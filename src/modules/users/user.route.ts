import { Router } from "express";
import { userController } from "./user.controller";
import { auth } from "../../middleware/auth";
const router: Router = Router();

const USER_ROLE = {
  admin: "admin",
  agent: "agent",
  user: "user",
} as const;

// /api/v
router
  .post("/", userController.createUser)
  .get("/", auth(USER_ROLE.admin, USER_ROLE.agent), userController.getAllUsers)
  .get(
    "/:id",
    auth(USER_ROLE.admin, USER_ROLE.user),
    userController.getUserByID,
  )
  .put(
    "/:id",
    auth(USER_ROLE.admin, USER_ROLE.user),
    userController.updateUserByID,
  )
  .delete("/:id", userController.deleteUserByID);

export const userRoute = router;
