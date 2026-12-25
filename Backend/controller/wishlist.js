
import mongoose from "mongoose";
import { Wishlist } from "../models/Wishlist.js";
import { Product } from "../models/Product.js";
import TryCatch from "../utils/TryCatch.js";

// Add product to wishlist
export const addToWishlist = TryCatch(async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({
      message: "Invalid product ID",
    });
  }

  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    {
      $addToSet: { products: productId },
    },
    {
      new: true,
      upsert: true,
    }
  );

  res.json({
    message: "Added to wishlist",
  });
});

// Remove product from wishlist
export const removeFromWishlist = TryCatch(async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({
      message: "Invalid product ID",
    });
  }

  await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    {
      $pull: { products: productId },
    }
  );

  res.json({
    message: "Removed from wishlist",
  });
});

// Fetch logged-in user's wishlist
export const fetchWishlist = TryCatch(async (req, res) => {
  const wishlist = await Wishlist.findOne({
    user: req.user._id,
  }).populate("products");

  res.json({
    products: wishlist ? wishlist.products : [],
  });
});
