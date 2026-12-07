import { Router } from "express";
import { profileController } from "./profile.controller";

const router: Router = Router();

// api/v1/profile
router.post("/", profileController.createProfile);

export const profileRoute = router;
