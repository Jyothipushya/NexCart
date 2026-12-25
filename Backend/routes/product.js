import express from "express";
import { isAuth } from "../middlewares/isAuth.js";

import {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  updateProductImage,
  importProducts,
} from "../controller/product.js";

import uploadFiles from "../middlewares/multer.js";
import uploadCsv from "../middlewares/uploadCsv.js";

const router = express.Router();

// Create product
router.post("/product/new", isAuth, uploadFiles, createProduct);

// Import products from CSV
router.post("/product/import", isAuth, uploadCsv.single("file"), importProducts);

// Get products
router.get("/product/all", getAllProducts);
router.get("/product/:id", getSingleProduct);

// Update product
router.put("/product/:id", isAuth, updateProduct);
router.post("/product/:id", isAuth, uploadFiles, updateProductImage);

export default router;