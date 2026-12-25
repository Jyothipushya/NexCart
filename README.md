# 🛒 NexCart – Full-Stack E-Commerce Platform

NexCart is a full-stack e-commerce web application built using the MERN stack. It provides a seamless online shopping experience with secure authentication, product management, cart and wishlist functionality, online payments, and order tracking.
## 📸 Application Screenshots

 Home Page 
 <img width="1840" height="901" alt="Screenshot 2026-12-25 085237" src="https://github.com/user-attachments/assets/3667a44d-4ecd-496c-96cc-f038c8fb8956" />
 Products Page
 <img width="1900" height="910" alt="Screenshot 2026-12-25 085316" src="https://github.com/user-attachments/assets/1c232286-a8db-4ea3-946c-817061680262" />
 Product Details  
 <img src="Y<img width="1903" height="908" alt="Screenshot 2026-12-25 085432" src="https://github.com/user-attachments/assets/b37f31c5-0645-4cf2-9500-7f12dbceb282" />
Cart & Checkout 
<img src="<img width="1885" height="905" alt="Screenshot 2026-12-25 085531" src="https://github.com/user-attachments/assets/3710401a-4cf5-4d9c-8a9f-64d4942e3986" />
 Order Tracking
 <img src="<img width="1891" height="848" alt="Screenshot 2026-12-25 085603" src="https://github.com/user-attachments/assets/6ca13825-0b02-448b-a01a-bfa175e02e7b" />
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


