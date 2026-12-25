# 🛒 NexCart – Full-Stack E-Commerce Platform

NexCart is a full-stack e-commerce web application built using the MERN stack. It provides a seamless online shopping experience with secure authentication, product management, cart and wishlist functionality, online payments, and order tracking.
## 📸 Application Screenshots

| Home Page | Products Page |
|:---:|:---:|
| <img src="<img width="1840" height="901" alt="Screenshot 2026-12-25 085237" src="https://github.com/user-attachments/assets/3667a44d-4ecd-496c-96cc-f038c8fb8956" />
" width="400"/> | <img src="<img width="1900" height="910" alt="Screenshot 2026-12-25 085316" src="https://github.com/user-attachments/assets/1c232286-a8db-4ea3-946c-817061680262" />
" width="400"/> |

| Product Details | Cart & Checkout |
|:---:|:---:|
| <img src="YOUR_PRODUCT_DETAILS_IMAGE_URL" width="400"/> | <img src="YOUR_CART_IMAGE_URL" width="400"/> |

| Admin Dashboard |
|:---:|
| <img src="YOUR_ADMIN_IMAGE_URL" width="400"/> |
## 🚀 Features

### 👤 User Features

- User registration and login
- Browse and search products
- Filter products by category
- Add products to cart
- Add and remove wishlist items
- Manage delivery addresses
- Secure checkout
- Cash on Delivery (COD)
- Online payments using Razorpay (Test Mode)
- Order history and order tracking
- Product reviews and ratings
- Email order confirmations

### 🔐 Admin Features

- Admin dashboard with statistics
- Add, update, and delete products
- Upload product images using Cloudinary
- Manage customer orders
- Update order statuses
- Import products through CSV
- Monitor orders and sales information

## 🛠️ Tech Stack

| Category          | Technologies                 |
| ----------------- | ---------------------------- |
| Frontend          | React.js, Vite, Tailwind CSS |
| Backend           | Node.js, Express.js          |
| Database          | MongoDB, Mongoose            |
| Authentication    | JWT                          |
| Image Storage     | Cloudinary                   |
| Payments          | Razorpay                     |
| API Communication | Axios                        |
| UI Components     | Shadcn UI, Lucide React      |
| Email             | Nodemailer                   |
| Version Control   | Git, GitHub                  |

## 📁 Project Structure

```text
NexCart/
│
├── Backend/
│   ├── controller/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   └── pages/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Jyothipushya/NexCart.git
cd NexCart
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file using `.env.example` and configure your environment variables.

Add your MongoDB connection string, JWT secret, Cloudinary credentials, Razorpay test credentials, and email configuration as required by the backend.

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend
npm install
npm run dev
```

The frontend will usually run at:

```text
http://localhost:5173
```

The backend runs on the configured server port (currently 5000).

## 💳 Payment Integration

NexCart supports:

- Cash on Delivery
- Razorpay online payment integration

Razorpay is configured for testing. Use valid test credentials to test the payment workflow.


---


