
import express from "express";
import { isAuth } from "../middlewares/isAuth.js";

import {
  addToWishlist,
  removeFromWishlist,
  fetchWishlist,
} from "../controller/wishlist.js";

const router = express.Router();

router.post("/wishlist/:productId", isAuth, addToWishlist);
router.delete("/wishlist/:productId", isAuth, removeFromWishlist);
router.get("/wishlist", isAuth, fetchWishlist);

export default router;
