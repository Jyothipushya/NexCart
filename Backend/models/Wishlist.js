
import mongoose from "mongoose";

const wishlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// One wishlist per user
wishlistSchema.index({ user: 1 }, { unique: true });

export const Wishlist = mongoose.model("Wishlist", wishlistSchema);
