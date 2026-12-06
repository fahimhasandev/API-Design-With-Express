import { Router } from "express";

import { userController } from "./user.controller";
const router: Router = Router();

// /api/v
router.post("/", userController.createUser);

export const userRoute = router;
