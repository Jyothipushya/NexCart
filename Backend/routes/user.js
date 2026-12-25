
import express from "express";
import {
  registerUser,
  loginUser,
  myProfile,
} from "../controller/user.js";
import { isAuth } from "../middlewares/isAuth.js";

const router = express.Router();

// Public routes
router.post("/user/register", registerUser);
router.post("/user/login", loginUser);

// Protected route
router.get("/user/me", isAuth, myProfile);

export default router;
