
import React from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CartData } from "@/context/CartContext";

import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";

const Cart = () => {
  const {
    cart,
    totalItem,
    subTotal,
    updateCart,
    removeFromCart,
  } = CartData();

  const navigate = useNavigate();

  const updateCartHandler = async (action, id) => {
    await updateCart(action, id);
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  return (
    <div className="qc-page min-h-screen pb-16">

      {/* Page Header */}
      <div className="border-b border-border bg-card">
        <div className="qc-container py-8">
          <p className="text-sm font-bold uppercase tracking-wider text-primary">
            Your Shopping Bag
          </p>

          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Review your items before proceeding to checkout.
          </p>
        </div>
      </div>

      <div className="qc-container py-8">

        {cart.length === 0 ? (

          /* Empty Cart */
          <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
              <ShoppingCart
                size={42}
                className="text-primary"
              />
            </div>

            <h2 className="mt-6 text-2xl font-extrabold">
              Your cart is empty
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Looks like you haven't added anything to your cart yet.
              Explore our collection and find something you love!
            </p>

            <Button
              className="mt-7 gap-2 rounded-xl px-7"
              onClick={() => navigate("/products")}
            >
              <ShoppingBag size={18} />
              Start Shopping
              <ArrowRight size={17} />
            </Button>
          </div>

        ) : (

          <>
            {/* Cart Count */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  Your Items
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  {totalItem} {totalItem === 1 ? "item" : "items"} in your cart
                </p>
              </div>

              <Button
                variant="outline"
                onClick={() => navigate("/products")}
                className="gap-2 rounded-xl"
              >
                Continue Shopping
                <ArrowRight size={16} />
              </Button>
            </div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">

              {/* Cart Products */}
              <div className="space-y-4 lg:col-span-2">

                {cart.map((item) => {
                  const product = item.product;

                  if (!product) return null;

                  return (
                    <div
                      key={item._id}
                      className="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-300 hover:shadow-md sm:flex-row sm:items-center"
                    >
                      {/* Product Image */}
                      <div
                        className="flex h-40 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-muted p-4 sm:h-32 sm:w-32 sm:shrink-0"
                        onClick={() =>
                          navigate(`/product/${product._id}`)
                        }
                      >
                        {product.images?.[0]?.url ? (
                          <img
                            src={product.images[0].url}
                            alt={product.title}
                            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <Package
                            size={40}
                            className="text-muted-foreground"
                          />
                        )}
                      </div>

                      {/* Product Information */}
                      <div className="flex flex-1 flex-col justify-between gap-4 sm:min-h-[120px]">
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/product/${product._id}`)
                            }
                            className="text-left text-base font-bold transition-colors hover:text-primary sm:text-lg"
                          >
                            {product.title}
                          </button>

                          <p className="mt-1 text-sm text-muted-foreground">
                            {product.category || "NexCart Collection"}
                          </p>

                          <p className="mt-2 text-lg font-extrabold text-primary">
                            ₹{formatPrice(product.price)}
                          </p>
                        </div>

                        {/* Quantity and Remove */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 rounded-xl border border-border p-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={Number(item.quauntity) <= 1}
                              onClick={() =>
                                updateCartHandler("dec", item._id)
                              }
                              className="h-8 w-8 rounded-lg"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={15} />
                            </Button>

                            <span className="min-w-6 text-center text-sm font-bold">
                              {item.quauntity}
                            </span>

                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                updateCartHandler("inc", item._id)
                              }
                              className="h-8 w-8 rounded-lg"
                              aria-label="Increase quantity"
                            >
                              <Plus size={15} />
                            </Button>
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => removeFromCart(item._id)}
                            className="gap-2 rounded-xl text-red-500 hover:bg-red-500/10 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                            Remove
                          </Button>
                        </div>
                      </div>

                      {/* Item Total */}
                      <div className="border-t border-border pt-3 text-right sm:min-w-[110px] sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                        <p className="text-xs text-muted-foreground">
                          Item Total
                        </p>

                        <p className="mt-1 text-lg font-extrabold">
                          ₹{formatPrice(
                            Number(product.price) * Number(item.quauntity)
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div className="lg:sticky lg:top-24">
                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">

                  <h2 className="text-xl font-extrabold">
                    Order Summary
                  </h2>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Review your order total.
                  </p>

                  <Separator className="my-5" />

                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Total Items
                      </span>

                      <span className="font-semibold">
                        {totalItem}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Subtotal
                      </span>

                      <span className="font-semibold">
                        ₹{formatPrice(subTotal)}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Delivery
                      </span>

                      <span className="font-semibold text-green-600">
                        Calculated at checkout
                      </span>
                    </div>
                  </div>

                  <Separator className="my-5" />

                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold">
                      Subtotal
                    </span>

                    <span className="text-2xl font-extrabold text-primary">
                      ₹{formatPrice(subTotal)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Final payable amount will be shown at checkout.
                  </p>

                  <Button
                    className="mt-6 h-12 w-full gap-2 rounded-xl text-base font-bold"
                    onClick={() => navigate("/checkout")}
                    disabled={cart.length === 0}
                  >
                    Proceed to Checkout
                    <ArrowRight size={18} />
                  </Button>

                  <Button
                    variant="outline"
                    className="mt-3 w-full rounded-xl"
                    onClick={() => navigate("/products")}
                  >
                    Continue Shopping
                  </Button>

                  {/* Shopping Benefits */}
                  <div className="mt-6 space-y-4 border-t border-border pt-5">
                    <div className="flex items-center gap-3">
                      <ShieldCheck
                        size={21}
                        className="text-primary"
                      />

                      <span className="text-xs font-medium text-muted-foreground">
                        Secure checkout
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <ShoppingBag
                        size={21}
                        className="text-primary"
                      />

                      <span className="text-xs font-medium text-muted-foreground">
                        Quality shopping experience
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Truck
                        size={21}
                        className="text-primary"
                      />

                      <span className="text-xs font-medium text-muted-foreground">
                        Delivery details at checkout
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;
