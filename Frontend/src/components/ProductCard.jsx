
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import {
  Heart,
  ArrowUpRight,
  Sparkles,
  Package,
  LoaderCircle,
} from "lucide-react";

import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

const ProductCard = ({ product, latest, onWishlistRemove }) => {
  const navigate = useNavigate();

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchWishlistStatus = async () => {
      if (!product?._id) return;

      const token = Cookies.get("token");

      if (!token) {
        setIsWishlisted(false);
        return;
      }

      try {
        const { data } = await axios.get(`${server}/api/wishlist`, {
          headers: { token },
        });

        if (cancelled) return;

        const exists = data.products?.some(
          (item) => item._id === product._id
        );

        setIsWishlisted(Boolean(exists));
      } catch (error) {
        console.log("Wishlist status error:", error);
      }
    };

    fetchWishlistStatus();

    return () => {
      cancelled = true;
    };
  }, [product?._id]);

  if (!product) return null;

  const toggleWishlist = async () => {
    const token = Cookies.get("token");

    if (!token) {
      toast.error("Please login to use wishlist");
      navigate("/login");
      return;
    }

    if (wishlistLoading) return;

    setWishlistLoading(true);

    try {
      if (isWishlisted) {
        await axios.delete(
          `${server}/api/wishlist/${product._id}`,
          { headers: { token } }
        );

        setIsWishlisted(false);

        if (onWishlistRemove) {
          onWishlistRemove(product._id);
        }

        toast.success("Removed from wishlist");
      } else {
        await axios.post(
          `${server}/api/wishlist/${product._id}`,
          {},
          { headers: { token } }
        );

        setIsWishlisted(true);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Wishlist operation failed"
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <div className="group mx-auto flex h-full w-full max-w-[340px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl">

      {/* Product Image */}
      <div className="relative overflow-hidden bg-muted">
        <Link
          to={`/product/${product._id}`}
          className="block"
        >
          <div className="flex h-[260px] items-center justify-center overflow-hidden p-6">
            {product.images?.[0]?.url ? (
              <img
                src={product.images[0].url}
                alt={product.title}
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
              <Package
                size={64}
                className="text-muted-foreground"
              />
            )}
          </div>
        </Link>

        {/* New Arrival Badge */}
        {latest === "yes" && (
          <Badge className="absolute left-3 top-3 gap-1 rounded-full bg-primary px-3 py-1 text-primary-foreground shadow-sm">
            <Sparkles size={12} />
            New Arrival
          </Badge>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={toggleWishlist}
          disabled={wishlistLoading}
          aria-label={
            isWishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          aria-pressed={isWishlisted}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/95 shadow-sm transition-all duration-200 hover:scale-110 hover:bg-card disabled:cursor-not-allowed disabled:opacity-60"
        >
          {wishlistLoading ? (
            <LoaderCircle
              size={19}
              className="animate-spin text-muted-foreground"
            />
          ) : (
            <Heart
              size={20}
              className={
                isWishlisted
                  ? "fill-red-500 text-red-500"
                  : "text-muted-foreground"
              }
            />
          )}
        </button>

        {/* Hover Quick View */}
        <Link
          to={`/product/${product._id}`}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 translate-y-3 whitespace-nowrap rounded-full bg-card px-5 py-2 text-sm font-semibold text-foreground opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
        >
          Quick View
        </Link>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-5">

        {/* Category */}
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="truncate text-xs font-bold uppercase tracking-wider text-primary">
            {product.category || "Collection"}
          </span>

          <span className="shrink-0 text-xs font-medium text-muted-foreground">
            NexCart
          </span>
        </div>

        {/* Product Name */}
        <Link to={`/product/${product._id}`}>
          <h3 className="truncate text-lg font-bold text-card-foreground transition-colors duration-200 group-hover:text-primary">
            {product.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="mt-2 min-h-[40px] text-sm leading-5 text-muted-foreground">
          {product.about?.slice(0, 65) || "Explore this product on NexCart."}
          {product.about?.length > 65 ? "..." : ""}
        </p>

        {/* Price and Button */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 mt-5">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">
              Price
            </p>

            <p className="text-2xl font-extrabold text-card-foreground">
              ₹{Number(product.price || 0).toLocaleString("en-IN")}
            </p>
          </div>

          <Button
            onClick={() => navigate(`/product/${product._id}`)}
            className="animated-button shrink-0 gap-1 rounded-xl px-4 font-semibold"
          >
            View Product
            <ArrowUpRight size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
