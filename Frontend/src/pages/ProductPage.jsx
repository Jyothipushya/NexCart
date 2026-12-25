
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

import Loading from "@/components/Loading";
import ProductCard from "@/components/ProductCard";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import { CartData } from "@/context/CartContext";
import { ProductData } from "@/context/ProductContext";
import { UserData } from "@/context/UserContext";

import { categories, server } from "@/main";

import {
  Edit,
  X,
  LoaderCircle,
  Heart,
  ShoppingCart,
  Package,
  Star,
  ShieldCheck,
  ImagePlus,
} from "lucide-react";

const ProductPage = () => {
  const { id } = useParams();

  const { fetchProduct, product, relatedProduct, loading } = ProductData();
  const { addToCart } = CartData();
  const { isAuth, user } = UserData();

  // Review states
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviewLoading, setReviewLoading] = useState(false);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Admin editing states
  const [show, setShow] = useState(false);
  const [title, setTitle] = useState("");
  const [about, setAbout] = useState("");
  const [stock, setStock] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [btnLoading, setBtnLoading] = useState(false);
  const [updatedImages, setUpdatedImages] = useState(null);

  // Fetch product
  useEffect(() => {
    fetchProduct(id);
  }, [id]);

  // Fetch reviews
  useEffect(() => {
    let cancelled = false;

    const fetchReviews = async () => {
      setReviewLoading(true);

      try {
        const { data } = await axios.get(
          `${server}/api/review/${id}`
        );

        if (cancelled) return;

        setReviews(data.reviews || []);
        setAverageRating(data.averageRating || 0);
        setTotalReviews(data.totalReviews || 0);
      } catch (error) {
        if (!cancelled) {
          toast.error("Failed to load reviews");
        }
      } finally {
        if (!cancelled) {
          setReviewLoading(false);
        }
      }
    };

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Check whether user has already reviewed
  const hasReviewed =
    isAuth &&
    reviews.some(
      (review) => review.user?._id === user?._id
    );

  // Add to cart
  const addToCartHandler = () => {
    if (!isAuth) {
      toast.error("Please login to add products to cart");
      return;
    }

    if (product.stock <= 0) {
      toast.error("This product is currently out of stock");
      return;
    }

    addToCart(id);
  };

  // Submit review
  const submitReviewHandler = async (e) => {
    e.preventDefault();

    if (!isAuth) {
      toast.error("Please login to submit a review");
      return;
    }

    if (comment.trim().length < 3) {
      toast.error("Review must contain at least 3 characters");
      return;
    }

    setReviewSubmitting(true);

    try {
      const { data } = await axios.post(
        `${server}/api/review/${id}`,
        {
          rating,
          comment: comment.trim(),
        },
        {
          headers: {
            token: Cookies.get("token"),
          },
        }
      );

      toast.success(data.message);

      setComment("");
      setRating(5);

      const response = await axios.get(
        `${server}/api/review/${id}`
      );

      setReviews(response.data.reviews || []);
      setAverageRating(response.data.averageRating || 0);
      setTotalReviews(response.data.totalReviews || 0);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to submit review"
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Open admin edit section
  const updateHandler = () => {
    if (!show && product) {
      setTitle(product.title || "");
      setAbout(product.about || "");
      setStock(product.stock ?? "");
      setPrice(product.price ?? "");
      setCategory(product.category || "");
    }

    setShow((previous) => !previous);
  };

  // Update product details
  const submitHandler = async (e) => {
    e.preventDefault();

    if (!title.trim() || !about.trim() || !category) {
      toast.error("Please fill in all product details");
      return;
    }

    if (Number(price) < 0 || Number(stock) < 0) {
      toast.error("Price and stock cannot be negative");
      return;
    }

    setBtnLoading(true);

    try {
      const { data } = await axios.put(
        `${server}/api/product/${id}`,
        {
          title: title.trim(),
          about: about.trim(),
          price: Number(price),
          stock: Number(stock),
          category,
        },
        {
          headers: {
            token: Cookies.get("token"),
          },
        }
      );

      toast.success(data.message);
      await fetchProduct(id);
      setShow(false);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update product"
      );
    } finally {
      setBtnLoading(false);
    }
  };

  // Update product images
  const handleSubmitImage = async (e) => {
    e.preventDefault();

    if (!updatedImages || updatedImages.length === 0) {
      toast.error("Please select new images");
      return;
    }

    setBtnLoading(true);

    const formData = new FormData();

    for (let i = 0; i < updatedImages.length; i++) {
      formData.append("files", updatedImages[i]);
    }

    try {
      const { data } = await axios.post(
        `${server}/api/product/${id}`,
        formData,
        {
          headers: {
            token: Cookies.get("token"),
          },
        }
      );

      toast.success(data.message);
      await fetchProduct(id);
      setUpdatedImages(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update images"
      );
    } finally {
      setBtnLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!product) {
    return (
      <div className="qc-page min-h-screen px-4 py-24">
        <div className="mx-auto max-w-lg text-center">
          <Package
            size={64}
            className="mx-auto mb-5 text-muted-foreground"
          />
          <h1 className="text-2xl font-bold">
            Product not found
          </h1>
          <p className="mt-2 text-muted-foreground">
            This product may have been removed or is unavailable.
          </p>
          <Button
            className="mt-6"
            onClick={() => window.history.back()}
          >
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const inStock = Number(product.stock) > 0;

  return (
    <div className="qc-page min-h-screen pb-16">

      {/* Breadcrumb */}
      <div className="border-b border-border bg-card">
        <div className="qc-container py-4">
          <p className="text-sm text-muted-foreground">
            Home <span className="mx-2">/</span>
            Products <span className="mx-2">/</span>
            <span className="font-medium text-foreground">
              {product.title}
            </span>
          </p>
        </div>
      </div>

      <div className="qc-container py-8 md:py-12">

        {/* Admin Controls */}
        {user?.role === "admin" && (
          <div className="mb-8 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">
                  Product Management
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Edit product information and images.
                </p>
              </div>

              <Button
                variant={show ? "outline" : "default"}
                onClick={updateHandler}
                className="gap-2"
              >
                {show ? <X size={17} /> : <Edit size={17} />}
                {show ? "Close Editor" : "Edit Product"}
              </Button>
            </div>

            {show && (
              <form
                onSubmit={submitHandler}
                className="mt-6 grid grid-cols-1 gap-5 border-t border-border pt-6 md:grid-cols-2"
              >
                <div className="space-y-2">
                  <Label>Product Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Product title"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Category</Label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  >
                    {categories.map((item) => (
                      <option value={item} key={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label>Product Description</Label>
                  <textarea
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    rows={3}
                    required
                    className="w-full rounded-md border border-input bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Price (₹)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Available Stock</Label>
                  <Input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <Button
                    type="submit"
                    disabled={btnLoading}
                    className="w-full sm:w-auto"
                  >
                    {btnLoading ? (
                      <LoaderCircle className="mr-2 animate-spin" size={17} />
                    ) : null}
                    Save Product Changes
                  </Button>
                </div>
              </form>
            )}

            {/* Admin Image Upload */}
            <form
              onSubmit={handleSubmitImage}
              className="mt-6 border-t border-border pt-6"
            >
              <Label className="mb-3 flex items-center gap-2">
                <ImagePlus size={17} />
                Update Product Images
              </Label>

              <input
                type="file"
                name="files"
                id="files"
                multiple
                accept="image/*"
                onChange={(e) =>
                  setUpdatedImages(e.target.files)
                }
                className="block w-full cursor-pointer rounded-lg border border-input bg-background p-3 text-sm"
              />

              {updatedImages?.length > 0 && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {updatedImages.length} image(s) selected
                </p>
              )}

              <Button
                type="submit"
                variant="outline"
                disabled={btnLoading}
                className="mt-4 gap-2"
              >
                {btnLoading ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <ImagePlus size={17} />
                )}
                Upload Images
              </Button>
            </form>
          </div>
        )}

        {/* Main Product Section */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-14">

          {/* Product Images */}
          <div className="min-w-0">
            <div className="overflow-hidden rounded-3xl border border-border bg-card p-3 shadow-sm sm:p-6">
              {product.images?.length > 0 ? (
                <Carousel>
                  <CarouselContent>
                    {product.images.map((image, index) => (
                      <CarouselItem key={image._id || index}>
                        <div className="flex h-[320px] items-center justify-center overflow-hidden rounded-2xl bg-muted p-5 sm:h-[480px] sm:p-8">
                          <img
                            src={image.url}
                            alt={`${product.title} - Image ${index + 1}`}
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>

                  {product.images.length > 1 && (
                    <>
                      <CarouselPrevious className="left-2 sm:left-4" />
                      <CarouselNext className="right-2 sm:right-4" />
                    </>
                  )}
                </Carousel>
              ) : (
                <div className="flex h-[320px] items-center justify-center rounded-2xl bg-muted sm:h-[480px]">
                  <Package
                    size={72}
                    className="text-muted-foreground"
                  />
                </div>
              )}
            </div>

            <p className="mt-3 text-center text-xs text-muted-foreground">
              Browse product images using the arrows.
            </p>
          </div>

          {/* Product Information */}
          <div className="space-y-6">

            <div>
              <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                {product.category || "Collection"}
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                {product.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 text-amber-500">
                  <Star size={18} className="fill-current" />
                  <span className="font-bold">
                    {Number(averageRating).toFixed(1)}
                  </span>
                </div>

                <span className="text-sm text-muted-foreground">
                  ({totalReviews} customer reviews)
                </span>
              </div>
            </div>

            <div className="border-y border-border py-6">
              <p className="text-sm font-medium text-muted-foreground">
                Price
              </p>

              <p className="mt-1 text-4xl font-extrabold tracking-tight text-primary">
                ₹{Number(product.price || 0).toLocaleString("en-IN")}
              </p>
            </div>

            <div>
              <h2 className="mb-2 text-lg font-bold">
                Product Description
              </h2>

              <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">
                {product.about}
              </p>
            </div>

            {/* Stock Information */}
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                  inStock
                    ? "bg-green-500/10 text-green-600"
                    : "bg-red-500/10 text-red-600"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    inStock ? "bg-green-500" : "bg-red-500"
                  }`}
                />
                {inStock
                  ? `${product.stock} items available`
                  : "Out of Stock"}
              </span>
            </div>

            {/* Add to Cart */}
            <div className="space-y-3">
              <Button
                onClick={addToCartHandler}
                disabled={!inStock}
                className="h-12 w-full gap-2 rounded-xl text-base font-bold shadow-md transition-all hover:shadow-lg"
              >
                <ShoppingCart size={19} />
                {inStock ? "Add to Cart" : "Currently Unavailable"}
              </Button>

              {!isAuth && (
                <p className="text-center text-sm text-muted-foreground">
                  Please login to add this product to your cart.
                </p>
              )}
            </div>

            {/* Trust Information */}
            <div className="grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                <ShieldCheck className="shrink-0 text-primary" size={23} />
                <div>
                  <p className="text-sm font-semibold">
                    Secure Shopping
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Shop with confidence
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                <Package className="shrink-0 text-primary" size={23} />
                <div>
                  <p className="text-sm font-semibold">
                    Quality Products
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Carefully selected
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="mt-16 border-t border-border pt-12">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-wider text-primary">
              Customer Experience
            </p>

            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Customer Reviews
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              See what customers think about this product.
            </p>
          </div>

          {/* Rating Summary */}
          <div className="mb-8 flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-center">
            <div className="text-center sm:min-w-[150px]">
              <p className="text-5xl font-extrabold">
                {Number(averageRating).toFixed(1)}
              </p>

              <div className="mt-2 flex justify-center text-amber-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={17}
                    className={
                      star <= Math.round(averageRating)
                        ? "fill-current"
                        : "text-muted-foreground"
                    }
                  />
                ))}
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                {totalReviews} reviews
              </p>
            </div>

            <div className="flex-1 border-t border-border pt-4 text-sm text-muted-foreground sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              Ratings and reviews from customers help others make better
              shopping decisions.
            </div>
          </div>

          {/* Review Form */}
          {isAuth ? (
            hasReviewed ? (
              <div className="mb-8 rounded-xl border border-green-500/20 bg-green-500/5 p-4 text-sm font-medium text-green-600">
                Thank you! You have already reviewed this product.
              </div>
            ) : (
              <form
                onSubmit={submitReviewHandler}
                className="mb-10 max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
              >
                <h3 className="text-lg font-bold">
                  Write a Review
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  Share your experience with this product.
                </p>

                <div className="mt-5">
                  <Label>Your Rating</Label>

                  <div className="mt-2 flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="transition-transform hover:scale-125"
                      >
                        <Star
                          size={30}
                          className={
                            star <= rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground"
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <Label>Your Review</Label>

                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What did you like or dislike about this product?"
                    rows={4}
                    maxLength={500}
                    required
                    className="w-full resize-y rounded-xl border border-input bg-background p-3 text-sm outline-none transition focus:ring-2 focus:ring-ring"
                  />

                  <p className="text-right text-xs text-muted-foreground">
                    {comment.length}/500 characters
                  </p>
                </div>

                <Button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="mt-3 gap-2"
                >
                  {reviewSubmitting && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {reviewSubmitting ? "Submitting..." : "Submit Review"}
                </Button>
              </form>
            )
          ) : (
            <div className="mb-8 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
              Please login to write a review.
            </div>
          )}

          {/* Existing Reviews */}
          <div className="max-w-3xl space-y-4">
            <h3 className="mb-4 text-lg font-bold">
              Customer Feedback ({totalReviews})
            </h3>

            {reviewLoading ? (
              <Loading />
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-8 text-center">
                <Heart
                  size={35}
                  className="mx-auto mb-3 text-muted-foreground"
                />

                <h4 className="font-semibold">
                  No reviews yet
                </h4>

                <p className="mt-1 text-sm text-muted-foreground">
                  Be the first to share your experience!
                </p>
              </div>
            ) : (
              reviews.map((review) => (
                <div
                  key={review._id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold">
                        {review.user?.email || "Customer"}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 text-amber-500">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={15}
                          className={
                            star <= review.rating
                              ? "fill-current"
                              : "text-muted-foreground"
                          }
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-muted-foreground">
                    {review.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Related Products */}
        {relatedProduct?.length > 0 && (
          <section className="mt-16 border-t border-border pt-12">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-primary">
                  You may also like
                </p>

                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                  Related Products
                </h2>
              </div>

              <p className="text-sm text-muted-foreground">
                Discover more from NexCart
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {relatedProduct.map((item) => (
                <ProductCard
                  key={item._id}
                  product={item}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductPage;
