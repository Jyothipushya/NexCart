
import { Product } from "../models/Product.js";
import TryCatch from "../utils/TryCatch.js";
import bufferGenerator from "../utils/bufferGenerator.js";
import cloudinary from "cloudinary";
import { parse } from "csv-parse/sync";
// Create Product
export const createProduct = TryCatch(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "You are not admin",
    });
  }

  const { title, about, category, price, stock } = req.body;
  const files = req.files;

  if (!title || !about || !category || price === undefined || stock === undefined) {
    return res.status(400).json({
      message: "All product fields are required",
    });
  }

  const numericPrice = Number(price);
  const numericStock = Number(stock);

  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({
      message: "Enter a valid product price",
    });
  }

  if (!Number.isInteger(numericStock) || numericStock < 0) {
    return res.status(400).json({
      message: "Enter a valid stock quantity",
    });
  }

  if (!files || files.length === 0) {
    return res.status(400).json({
      message: "Please upload at least one image",
    });
  }

  const uploadedImage = [];

  try {
    for (const file of files) {
      const fileBuffer = bufferGenerator(file);

      const result = await cloudinary.v2.uploader.upload(
        fileBuffer.content
      );

      uploadedImage.push({
        id: result.public_id,
        url: result.secure_url,
      });
    }

    const product = await Product.create({
      title: title.trim(),
      about: about.trim(),
      category,
      price: numericPrice,
      stock: numericStock,
      images: uploadedImage,
    });

    res.status(201).json({
      message: "Product Created Successfully",
      product,
    });
  } catch (error) {
    // Remove uploaded images if product creation fails
    for (const image of uploadedImage) {
      await cloudinary.v2.uploader.destroy(image.id).catch(() => {});
    }

    throw error;
  }
});

// Get All Products
export const getAllProducts = TryCatch(async (req, res) => {
  const { search, category, page = 1, sortByPrice } = req.query;

  const currentPage = Math.max(1, Number(page) || 1);
  const limit = 8;
  const skip = (currentPage - 1) * limit;

  const filter = {};

  if (search) {
    filter.title = {
      $regex: search,
      $options: "i",
    };
  }

  if (category) {
    filter.category = category;
  }

  let sortOption = { createdAt: -1 };

  if (sortByPrice === "lowToHigh") {
    sortOption = { price: 1 };
  } else if (sortByPrice === "highToLow") {
    sortOption = { price: -1 };
  }

  const [products, categories, newProduct, countProduct] =
    await Promise.all([
      Product.find(filter)
        .sort(sortOption)
        .limit(limit)
        .skip(skip),

      Product.distinct("category"),

      Product.find()
        .sort({ createdAt: -1 })
        .limit(4),

      Product.countDocuments(filter),
    ]);

  const totalPages = Math.ceil(countProduct / limit);

  res.json({
    products,
    categories,
    totalPages,
    newProduct,
  });
});

// Get Single Product
export const getSingleProduct = TryCatch(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  const relatedProduct = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
  }).limit(4);

  res.json({
    product,
    relatedProduct,
  });
});

// Update Product
export const updateProduct = TryCatch(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "You are not admin",
    });
  }

  const { title, about, category, price, stock } = req.body;

  const updateFields = {};

  if (title !== undefined) updateFields.title = title;
  if (about !== undefined) updateFields.about = about;
  if (category !== undefined) updateFields.category = category;
  if (price !== undefined) updateFields.price = Number(price);
  if (stock !== undefined) updateFields.stock = Number(stock);

  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    updateFields,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedProduct) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  res.json({
    message: "Product Updated",
    updatedProduct,
  });
});

// Update Product Images
export const updateProductImage = TryCatch(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "You are not admin",
    });
  }

  const { id } = req.params;
  const files = req.files;

  if (!files || files.length === 0) {
    return res.status(400).json({
      message: "Please upload images",
    });
  }

  const product = await Product.findById(id);

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  const uploadedImage = [];

  try {
    for (const file of files) {
      const fileBuffer = bufferGenerator(file);

      const result = await cloudinary.v2.uploader.upload(
        fileBuffer.content
      );

      uploadedImage.push({
        id: result.public_id,
        url: result.secure_url,
      });
    }

    const oldImages = product.images || [];

    product.images = uploadedImage;
    await product.save();

    // Delete old images after the new images are saved
    for (const img of oldImages) {
      if (img.id) {
        await cloudinary.v2.uploader.destroy(img.id);
      }
    }

    res.status(200).json({
      message: "Images Updated Successfully",
      product,
    });
  } catch (error) {
    // Clean up newly uploaded images if update fails
    for (const image of uploadedImage) {
      await cloudinary.v2.uploader.destroy(image.id).catch(() => {});
    }

    throw error;
  }
});
// Bulk Import Products from CSV
export const importProducts = TryCatch(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "You are not admin",
    });
  }

  if (!req.file) {
    return res.status(400).json({
      message: "Please upload a CSV file",
    });
  }

  let rows;

  try {
    rows = parse(req.file.buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid CSV file format",
    });
  }

  if (rows.length === 0) {
    return res.status(400).json({
      message: "CSV file is empty",
    });
  }

  if (rows.length > 100) {
    return res.status(400).json({
      message: "Maximum 100 products allowed per import",
    });
  }

  const requiredColumns = [
    "title",
    "about",
    "category",
    "price",
    "stock",
    "imageUrl",
  ];

  const missingColumns = requiredColumns.filter(
    (column) => !Object.keys(rows[0]).includes(column)
  );

  if (missingColumns.length > 0) {
    return res.status(400).json({
      message: `Missing CSV columns: ${missingColumns.join(", ")}`,
    });
  }

  let importedCount = 0;
  const errors = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    let uploadedImage = null;

    try {
      const title = row.title?.trim();
      const about = row.about?.trim();
      const category = row.category?.trim();
      const price = Number(row.price);
      const stock = Number(row.stock);
      const imageUrl = row.imageUrl?.trim();

      if (!title || !about || !category || !imageUrl) {
        throw new Error("Some product fields are empty");
      }

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Invalid product price");
      }

      if (!Number.isInteger(stock) || stock < 0) {
        throw new Error("Invalid stock quantity");
      }

      const parsedUrl = new URL(imageUrl);

      // Accept only HTTPS Unsplash image URLs
      if (
        parsedUrl.protocol !== "https:" ||
        parsedUrl.hostname !== "images.unsplash.com"
      ) {
        throw new Error("Image URL must be a valid Unsplash HTTPS URL");
      }

      const result = await cloudinary.v2.uploader.upload(imageUrl, {
        folder: "NexCart/products",
      });

      uploadedImage = {
        id: result.public_id,
        url: result.secure_url,
      };

      await Product.create({
        title,
        about,
        category,
        price,
        stock,
        images: [uploadedImage],
      });

      importedCount++;
    } catch (error) {
      if (uploadedImage?.id) {
        await cloudinary.v2.uploader
          .destroy(uploadedImage.id)
          .catch(() => {});
      }

      errors.push({
        row: i + 2,
        title: row.title || "Unknown product",
        message: error.message,
      });
    }
  }

  res.status(200).json({
    message: "CSV import completed",
    importedCount,
    failedCount: errors.length,
    errors,
  });
});
