

import { server } from "@/main";
import axios from "axios";
import { createContext, useContext, useEffect, useState } from "react";

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [newProd, setNewProd] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [categories, setCategories] = useState([]);

  // Product details
  const [product, setProduct] = useState([]);
  const [relatedProduct, setRelatedProduct] = useState([]);

  // Fetch all products with filters and pagination
  async function fetchProducts(signal) {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        search,
        category,
        sortByPrice: price,
        page: String(page),
      });

      const { data } = await axios.get(
        `${server}/api/product/all?${params.toString()}`,
        { signal }
      );

      setProducts(
        Array.isArray(data.products) ? data.products : []
      );

      setNewProd(
        Array.isArray(data.newProduct) ? data.newProduct : []
      );

      setCategories(
        Array.isArray(data.categories) ? data.categories : []
      );

      setTotalPages(
        Math.max(1, Number(data.totalPages) || 1)
      );
    } catch (error) {
      if (!axios.isCancel(error)) {
        console.error("Fetch products error:", error);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  // Fetch individual product and related products
  async function fetchProduct(id, signal) {
    if (!id) return;

    setLoading(true);

    try {
      const { data } = await axios.get(
        `${server}/api/product/${id}`,
        { signal }
      );

      setProduct(data.product || []);

      setRelatedProduct(
        Array.isArray(data.relatedProduct)
          ? data.relatedProduct
          : []
      );
    } catch (error) {
      if (!axios.isCancel(error)) {
        console.error("Fetch product details error:", error);
        setProduct([]);
        setRelatedProduct([]);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }

  // Automatically fetch products when filters or page change
  useEffect(() => {
    const controller = new AbortController();

    fetchProducts(controller.signal);

    return () => {
      controller.abort();
    };
  }, [search, category, page, price]);

  return (
    <ProductContext.Provider
      value={{
        loading,

        // Product collections
        products,
        newProd,
        product,
        relatedProduct,

        // Search
        search,
        setSearch,

        // Categories
        categories,
        category,
        setCategory,

        // Price sorting
        price,
        setPrice,

        // Pagination
        page,
        setPage,
        totalPages,

        // Functions
        fetchProduct,
        fetchProducts,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const ProductData = () => useContext(ProductContext);
