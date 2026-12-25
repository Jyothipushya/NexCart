
import React, { useEffect, useState } from "react";
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { Heart, ShoppingBag, ArrowRight, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ProductCard from "@/components/ProductCard";
import Loading from "@/components/Loading";
import { Button } from "@/components/ui/button";

const Wishlist = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    const token = Cookies.get("token");

    if (!token) {
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      const { data } = await axios.get(`${server}/api/wishlist`, {
        headers: { token },
      });

      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch wishlist"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveProduct = (productId) => {
    setProducts((prevProducts) =>
      prevProducts.filter((product) => product._id !== productId)
    );
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <main className="qc-page min-h-screen py-10 sm:py-14">
      <div className="qc-container">

        {/* Page heading */}
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Heart size={30} />
          </div>

          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
            Your saved collection
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            My Wishlist
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
            Keep the products you love in one place and find your next
            favorite whenever you're ready.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2 text-sm font-semibold text-foreground shadow-sm">
            <Heart size={16} className="text-primary" />
            {products.length} {products.length === 1 ? "Item" : "Items"} Saved
          </div>
        </div>

        {/* Wishlist toolbar */}
        {products.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Your favorite products
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Products you've saved for later.
              </p>
            </div>

            <Button
              variant="outline"
              onClick={fetchWishlist}
              className="gap-2"
            >
              <RefreshCw size={15} />
              Refresh
            </Button>
          </div>
        )}

        {/* Empty wishlist */}
        {products.length === 0 ? (
          <div className="qc-card mx-auto max-w-xl px-6 py-14 text-center sm:py-16">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
              <ShoppingBag size={36} className="text-primary" />
            </div>

            <h2 className="text-2xl font-bold text-foreground">
              Your wishlist is empty
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
              You haven't saved any products yet. Explore our collection
              and tap the heart icon on products you love.
            </p>

            <Button
              onClick={() => navigate("/products")}
              className="mt-7 gap-2"
            >
              Explore Products
              <ArrowRight size={17} />
            </Button>
          </div>
        ) : (
          /* Wishlist products */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onWishlistRemove={handleRemoveProduct}
              />
            ))}
          </div>
        )}

      </div>
    </main>
  );
};

export default Wishlist;
