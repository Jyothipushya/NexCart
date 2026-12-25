
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [totalItem, setTotalItem] = useState(0);
  const [subTotal, setSubTotal] = useState(0);
  const [cart, setCart] = useState([]);

  // Get the latest authentication token
  const getAuthConfig = () => ({
    headers: {
      token: Cookies.get("token"),
    },
  });

  // Fetch cart items
  async function fetchCart() {
    const token = Cookies.get("token");

    if (!token) {
      setCart([]);
      setTotalItem(0);
      setSubTotal(0);
      return;
    }

    setLoading(true);

    try {
      const { data } = await axios.get(
        `${server}/api/cart/all`,
        getAuthConfig()
      );

      setCart(Array.isArray(data.cart) ? data.cart : []);
      setTotalItem(Number(data.sumofQuantities) || 0);
      setSubTotal(Number(data.subTotal) || 0);
    } catch (error) {
      console.error("Fetch cart error:", error);

      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        setCart([]);
        setTotalItem(0);
        setSubTotal(0);
      }
    } finally {
      setLoading(false);
    }
  }

  // Add product to cart
  async function addToCart(product) {
    try {
      const { data } = await axios.post(
        `${server}/api/cart/add`,
        { product },
        getAuthConfig()
      );

      toast.success(data.message || "Product added to cart");
      await fetchCart();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to add product to cart"
      );
    }
  }

  // Increase or decrease cart quantity
  async function updateCart(action, id) {
    try {
      await axios.post(
        `${server}/api/cart/update?action=${action}`,
        { id },
        getAuthConfig()
      );

      await fetchCart();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update cart"
      );
    }
  }

  // Remove product from cart
  async function removeFromCart(id) {
    try {
      const { data } = await axios.get(
        `${server}/api/cart/remove/${id}`,
        getAuthConfig()
      );

      toast.success(data.message || "Product removed from cart");
      await fetchCart();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to remove product"
      );
    }
  }

  // Load cart when application starts
  useEffect(() => {
    fetchCart();
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        totalItem,
        subTotal,
        fetchCart,
        addToCart,
        setTotalItem,
        updateCart,
        removeFromCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const CartData = () => useContext(CartContext);
