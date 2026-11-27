import { Router } from "express";
import { authController } from "./auth.controller.js";

const router = Router();

// /api/v1/auth
router.post("/signup", authController.signupUser);
router.post("/login", authController.loginUser);

export const authRoute = router;
