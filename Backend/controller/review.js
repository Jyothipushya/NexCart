import mongoose from "mongoose";
import { Review } from "../models/Review.js";
import { Product } from "../models/Product.js";
import TryCatch from "../utils/TryCatch.js";

// Submit a review
export const addReview = TryCatch(async (req, res) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({
      message: "Rating must be an integer between 1 and 5",
    });
  }

  if (
    typeof comment !== "string" ||
    comment.trim().length < 3 ||
    comment.trim().length > 500
  ) {
    return res.status(400).json({
      message: "Comment must be between 3 and 500 characters",
    });
  }

  try {
    const review = await Review.create({
      product: productId,
      user: req.user._id,
      rating,
      comment: comment.trim(),
    });

    res.status(201).json({
      message: "Review submitted successfully",
      review,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already reviewed this product",
      });
    }

    throw error;
  }
});

// Get all reviews for a product
export const getProductReviews = TryCatch(async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  const reviews = await Review.find({ product: productId })
    .populate("user", "email")
    .sort({ createdAt: -1 });

  const totalReviews = reviews.length;

  const averageRating =
    totalReviews > 0
      ? Number(
          (
            reviews.reduce((sum, review) => sum + review.rating, 0) /
            totalReviews
          ).toFixed(1)
        )
      : 0;

  res.json({
    reviews,
    totalReviews,
    averageRating,
  });
});