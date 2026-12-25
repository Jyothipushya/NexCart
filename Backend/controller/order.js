
import dotenv from "dotenv";
dotenv.config();

import Razorpay from "razorpay";
import crypto from "crypto";
import TryCatch from "../utils/TryCatch.js";
import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import sendOrderConfirmation from "../utils/sendOrderConfirmation.js";

// ==========================================
// RAZORPAY INITIALIZATION
// ==========================================

const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

// ==========================================
// ORDER STATUS CONFIGURATION
// ==========================================

const allowedStatuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const statusMessages = {
  Pending: "Your order has been placed successfully.",
  Processing: "Your order is being prepared.",
  Shipped: "Your order has been shipped.",
  "Out for Delivery": "Your order is out for delivery.",
  Delivered: "Your order has been delivered successfully.",
  Cancelled: "Your order has been cancelled.",
};

// ==========================================
// 1. CASH ON DELIVERY
// ==========================================

export const newOrderCod = TryCatch(async (req, res) => {
  const { phone, address } = req.body;

  if (!phone || !address) {
    return res.status(400).json({
      message: "Phone and address are required",
    });
  }

  const cart = await Cart.find({
    user: req.user._id,
  }).populate("product");

  if (!cart.length) {
    return res.status(400).json({
      message: "Cart is empty",
    });
  }

  const items = cart.map((item) => {
    if (!item.product) {
      throw new Error("A product in your cart is unavailable");
    }

    return {
      product: item.product._id,
      name: item.product.title,
      price: item.product.price,
      quantity: item.quauntity,
    };
  });

  const subTotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  for (const item of items) {
    const product = await Product.findById(item.product);

    if (!product || product.stock < item.quantity) {
      return res.status(400).json({
        message: `Insufficient stock for ${item.name}`,
      });
    }
  }

  const order = await Order.create({
    items,
    method: "cod",
    paymentStatus: "Pending",
    status: "Pending",
    statusHistory: [
      {
        status: "Pending",
        message: statusMessages.Pending,
        updatedAt: new Date(),
      },
    ],
    user: req.user._id,
    phone,
    address,
    subTotal,
  });

  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: {
        stock: -item.quantity,
        sold: item.quantity,
      },
    });
  }

  await Cart.deleteMany({
    user: req.user._id,
  });

  await sendOrderConfirmation({
    email: req.user.email,
    subject: "Order Confirmation",
    orderId: order._id,
    products: items,
    totalAmount: subTotal,
  });

  res.status(201).json({
    message: "Order created successfully",
    order,
  });
});

// ==========================================
// 2. GET MY ORDERS
// ==========================================

export const getAllOrders = TryCatch(async (req, res) => {
  const orders = await Order.find({
    user: req.user._id,
  }).sort({ createdAt: -1 });

  res.json({ orders });
});

// ==========================================
// 3. GET ALL ORDERS (ADMIN)
// ==========================================

export const getAllOrdersAdmin = TryCatch(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "You are not admin",
    });
  }

  const orders = await Order.find()
    .populate("user", "email")
    .sort({ createdAt: -1 });

  res.json(orders);
});

// ==========================================
// 4. GET SINGLE ORDER
// ==========================================

export const getMyOrder = TryCatch(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("items.product")
    .populate("user", "email");

  if (!order) {
    return res.status(404).json({
      message: "Order not found",
    });
  }

  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      message: "You are not authorized to view this order",
    });
  }

  res.json(order);
});

// ==========================================
// 5. UPDATE ORDER STATUS (ADMIN)
// ==========================================

export const updateStatus = TryCatch(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "You are not admin",
    });
  }

  const { status } = req.body;

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid order status",
    });
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      message: "Order not found",
    });
  }

  if (order.status === status) {
    return res.json({
      message: "Order already has this status",
      order,
    });
  }

  if (order.status === "Delivered" || order.status === "Cancelled") {
    return res.status(400).json({
      message: `A ${order.status.toLowerCase()} order cannot be updated`,
    });
  }

  order.status = status;

  order.statusHistory.push({
    status,
    message: statusMessages[status],
    updatedAt: new Date(),
    updatedBy: req.user._id,
  });

  await order.save();

  res.json({
    message: "Order status and tracking history updated successfully",
    order,
  });
});

// ==========================================
// 6. ADMIN STATISTICS
// ==========================================

export const getStats = TryCatch(async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "You are not admin",
    });
  }

  const cod = await Order.countDocuments({
    method: "cod",
  });

  const online = await Order.countDocuments({
    method: "online",
  });

  const products = await Product.find();

  const data = products.map((product) => ({
    name: product.title,
    sold: product.sold,
  }));

  res.json({
    cod,
    online,
    data,
  });
});

// ==========================================
// 7. CREATE RAZORPAY ORDER
// ==========================================

export const newOrderOnline = async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(503).json({
        message: "Online payment is currently unavailable",
      });
    }

    const { phone, address } = req.body;

    if (!phone || !address) {
      return res.status(400).json({
        message: "Phone and address are required",
      });
    }

    const cart = await Cart.find({
      user: req.user._id,
    }).populate("product");

    if (!cart.length) {
      return res.status(400).json({
        message: "Cart is empty",
      });
    }

    for (const item of cart) {
      if (!item.product) {
        return res.status(400).json({
          message: "A product in your cart is unavailable",
        });
      }

      if (item.product.stock < item.quauntity) {
        return res.status(400).json({
          message: `Insufficient stock for ${item.product.title}`,
        });
      }
    }

    const subTotal = cart.reduce(
      (total, item) =>
        total + item.product.price * item.quauntity,
      0
    );

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(subTotal * 100),
      currency: "INR",
      receipt: `nex_${Date.now()}`,
      notes: {
        userId: req.user._id.toString(),
        phone: String(phone),
        address: String(address),
        subTotal: String(subTotal),
      },
    });

    res.status(200).json({
      success: true,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.log("Razorpay order error:", error.message);

    res.status(500).json({
      message: "Failed to create Razorpay order",
    });
  }
};

// ==========================================
// 8. VERIFY RAZORPAY PAYMENT
// ==========================================

export const verifyPayment = async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(503).json({
        message: "Online payment is currently unavailable",
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        message: "Payment verification details are required",
      });
    }

    // 1. Verify Razorpay signature

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const receivedBuffer = Buffer.from(razorpay_signature, "hex");
    const generatedBuffer = Buffer.from(generatedSignature, "hex");

    if (
      receivedBuffer.length !== generatedBuffer.length ||
      !crypto.timingSafeEqual(receivedBuffer, generatedBuffer)
    ) {
      return res.status(400).json({
        message: "Invalid payment signature",
      });
    }

    // 2. Prevent duplicate order creation

    const existingOrder = await Order.findOne({
      paymentInfo: razorpay_payment_id,
    });

    if (existingOrder) {
      return res.json({
        success: true,
        message: "Order already exists",
        order: existingOrder,
      });
    }

    // 3. Fetch actual Razorpay order and payment

    const razorpayOrder = await razorpay.orders.fetch(
      razorpay_order_id
    );

    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    // 4. Verify ownership

    if (
      !razorpayOrder.notes ||
      razorpayOrder.notes.userId !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Invalid payment order",
      });
    }

    // 5. Verify payment details

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured" ||
      payment.amount !== razorpayOrder.amount ||
      payment.currency !== "INR" ||
      razorpayOrder.currency !== "INR"
    ) {
      return res.status(400).json({
        message: "Payment is not successfully captured",
      });
    }

    // 6. Get customer's cart

    const cart = await Cart.find({
      user: req.user._id,
    }).populate("product");

    if (!cart.length) {
      return res.status(400).json({
        message: "Cart is empty. Please contact support regarding your payment.",
      });
    }

    // 7. Create order item snapshots

    const items = [];

    for (const item of cart) {
      if (!item.product) {
        return res.status(400).json({
          message: "A product in your cart is unavailable. Please contact support.",
        });
      }

      items.push({
        product: item.product._id,
        name: item.product.title,
        price: item.product.price,
        quantity: item.quauntity,
      });
    }

    const subTotal = items.reduce(
      (total, item) =>
        total + item.price * item.quantity,
      0
    );

    // 8. Verify amount

    const expectedAmount = Math.round(subTotal * 100);

    if (
      payment.amount !== expectedAmount ||
      Number(razorpayOrder.notes.subTotal) !== subTotal
    ) {
      return res.status(409).json({
        message:
          "Cart amount has changed. Please contact support regarding your payment.",
      });
    }

    // 9. Check product stock again

    for (const item of items) {
      const product = await Product.findById(item.product);

      if (!product || product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${item.name}. Please contact support regarding your payment.`,
        });
      }
    }

    // 10. Create paid order with initial tracking event

    const order = await Order.create({
      items,
      method: "online",
      paymentStatus: "Paid",
      status: "Pending",
      statusHistory: [
        {
          status: "Pending",
          message: statusMessages.Pending,
          updatedAt: new Date(),
        },
      ],
      user: req.user._id,
      phone: Number(razorpayOrder.notes.phone),
      address: razorpayOrder.notes.address,
      subTotal,
      paidAt: new Date(),
      paymentInfo: razorpay_payment_id,
    });

    // 11. Update product stock and sold count

    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: {
          stock: -item.quantity,
          sold: item.quantity,
        },
      });
    }

    // 12. Clear cart

    await Cart.deleteMany({
      user: req.user._id,
    });

    // 13. Send confirmation email

    await sendOrderConfirmation({
      email: req.user.email,
      subject: "Order Confirmation",
      orderId: order._id,
      products: items,
      totalAmount: subTotal,
    });

    return res.status(201).json({
      success: true,
      message: "Payment verified and order created successfully",
      order,
    });
  } catch (error) {
    console.log("Razorpay verification error:", error.message);

    // Handle duplicate payment ID

    if (error.code === 11000) {
      const order = await Order.findOne({
        paymentInfo: req.body.razorpay_payment_id,
      });

      if (order) {
        return res.json({
          success: true,
          message: "Order already exists",
          order,
        });
      }
    }

    res.status(500).json({
      message: "Payment verification failed",
    });
  }
};
