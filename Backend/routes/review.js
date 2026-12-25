import express from "express";
import { isAuth } from "../middlewares/isAuth.js";
import {
  addReview,
  getProductReviews,
} from "../controller/review.js";

const router = express.Router();

// Submit a review (login required)
router.post("/review/:productId", isAuth, addReview);

// Get reviews for a product (public)
router.get("/review/:productId", getProductReviews);

export default router;