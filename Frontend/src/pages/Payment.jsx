
import Loading from "@/components/Loading";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CartData } from "@/context/CartContext";
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

// Load Razorpay Checkout script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const Payment = () => {
  const { cart, subTotal, fetchCart } = CartData();

  const [address, setAddress] = useState("");
  const [method, setMethod] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  async function fetchAddress() {
    try {
      const { data } = await axios.get(`${server}/api/address/${id}`, {
        headers: {
          token: Cookies.get("token"),
        },
      });

      setAddress(data);
    } catch (error) {
      console.log(error);
      toast.error(
        error.response?.data?.message || "Failed to fetch address"
      );
    }
  }

  useEffect(() => {
    fetchAddress();
  }, [id]);

  const paymentHandler = async () => {
    if (!method) {
      toast.error("Please select a payment method");
      return;
    }

    if (!address) {
      toast.error("Please select a delivery address");
      return;
    }

    if (!cart || cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    // Cash on Delivery
    if (method === "cod") {
      setLoading(true);

      try {
        const { data } = await axios.post(
          `${server}/api/order/new/cod`,
          {
            method,
            phone: address.phone,
            address: address.address,
          },
          {
            headers: {
              token: Cookies.get("token"),
            },
          }
        );

        toast.success(data.message);
        await fetchCart();
        navigate("/orders");
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Order creation failed"
        );
      } finally {
        setLoading(false);
      }
    }

    // Razorpay Online Payment
    if (method === "online") {
      try {
        setLoading(true);

        const scriptLoaded = await loadRazorpayScript();

        if (!scriptLoaded) {
          toast.error("Unable to load Razorpay. Please try again.");
          setLoading(false);
          return;
        }

        const { data } = await axios.post(
          `${server}/api/order/new/online`,
          {
            method,
            phone: address.phone,
            address: address.address,
          },
          {
            headers: {
              token: Cookies.get("token"),
            },
          }
        );

        if (!data.success || !data.orderId || !data.keyId) {
          throw new Error("Failed to create Razorpay order");
        }

        const options = {
          key: data.keyId,
          amount: data.amount,
          currency: data.currency,
          name: "NexCart",
          description: "E-commerce Purchase",
          order_id: data.orderId,

          prefill: {
            contact: String(address.phone || ""),
          },

          theme: {
            color: "#2563eb",
          },

          handler: async function (response) {
            try {
              setLoading(true);

              const { data: verifyData } = await axios.post(
                `${server}/api/order/verify/payment`,
                {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
                {
                  headers: {
                    token: Cookies.get("token"),
                  },
                }
              );

              if (verifyData.success) {
                toast.success(
                  verifyData.message || "Payment successful!"
                );

                await fetchCart();
                navigate("/orders");
              } else {
                toast.error(
                  verifyData.message || "Payment verification failed"
                );
              }
            } catch (error) {
              toast.error(
                error.response?.data?.message ||
                  "Payment verification failed. Please contact support if money was deducted."
              );
            } finally {
              setLoading(false);
            }
          },

          modal: {
            ondismiss: function () {
              setLoading(false);
              toast("Payment window closed");
            },
          },
        };

        setLoading(false);

        const razorpay = new window.Razorpay(options);

        razorpay.on("payment.failed", function (response) {
          toast.error(
            response.error?.description || "Payment failed. Please try again."
          );
        });

        razorpay.open();
      } catch (error) {
        console.log("Razorpay Error:", error);

        toast.error(
          error.response?.data?.message ||
            error.message ||
            "Payment failed. Please try again."
        );

        setLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="qc-page min-h-[70vh] flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  return (
    <div className="qc-page min-h-[70vh] py-8 sm:py-12">
      <div className="qc-container max-w-6xl">
        <Link
          to="/checkout"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6"
        >
          <ArrowLeft size={16} />
          Back to Addresses
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <CreditCard size={23} />
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Complete Your Order
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Review your items and choose a payment method.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8 items-start">
          <div className="space-y-7">
            {/* Products */}
            <section className="qc-card p-5 sm:p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Package size={19} className="text-primary" />
                    Order Items
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {cart?.length || 0} product(s) in your order
                  </p>
                </div>
              </div>

              <Separator className="mb-5" />

              {cart && cart.length > 0 ? (
                <div className="space-y-5">
                  {cart.map((item, index) => (
                    <div
                      key={item._id || item.product?._id || index}
                      className="flex gap-4 items-center"
                    >
                      <div className="h-20 w-20 shrink-0 rounded-xl bg-muted overflow-hidden">
                        <img
                          src={
                            item.product?.images?.[0]?.url ||
                            "https://placehold.co/200x200?text=Product"
                          }
                          alt={item.product?.title || "Product"}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">
                          {item.product?.title}
                        </h3>

                        <p className="text-sm text-muted-foreground mt-1">
                          ₹{item.product?.price} × {item.quauntity}
                        </p>

                        <p className="font-semibold text-primary mt-2">
                          ₹
                          {(
                            Number(item.product?.price || 0) *
                            Number(item.quauntity || 0)
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-6">
                  Your cart is empty.
                </p>
              )}
            </section>

            {/* Delivery Address */}
            <section className="qc-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-5">
                <MapPin size={19} className="text-primary" />
                Delivery Address
              </h2>

              <Separator className="mb-5" />

              {address ? (
                <div className="flex gap-4 items-start">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Truck size={20} />
                  </div>

                  <div>
                    <p className="font-medium">Delivering to</p>

                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                      {address.address}
                    </p>

                    <p className="text-sm text-muted-foreground mt-2">
                      Phone: {address.phone}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Loading delivery address...
                </p>
              )}
            </section>

            {/* Payment Method */}
            <section className="qc-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <CreditCard size={19} className="text-primary" />
                Select Payment Method
              </h2>

              <p className="text-sm text-muted-foreground mb-5">
                Choose how you would like to pay.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setMethod("cod")}
                  className={`relative flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                    method === "cod"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Truck size={21} />
                  </div>

                  <div className="flex-1">
                    <p className="font-semibold">Cash on Delivery</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Pay when your order arrives.
                    </p>
                  </div>

                  {method === "cod" && (
                    <CheckCircle2
                      size={20}
                      className="text-primary shrink-0"
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setMethod("online")}
                  className={`relative flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                    method === "online"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <CreditCard size={21} />
                  </div>

                  <div className="flex-1">
                    <p className="font-semibold">Online Payment</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Pay securely using Razorpay.
                    </p>
                  </div>

                  {method === "online" && (
                    <CheckCircle2
                      size={20}
                      className="text-primary shrink-0"
                    />
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Order Summary */}
          <aside className="qc-card p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold mb-5">
              Order Summary
            </h2>

            <Separator className="mb-5" />

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Items ({cart?.length || 0})
                </span>
                <span className="font-medium">
                  ₹{Number(subTotal || 0).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Delivery
                </span>
                <span className="font-medium text-green-600">
                  Free
                </span>
              </div>
            </div>

            <Separator className="my-5" />

            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">Total Amount</span>
              <span className="text-2xl font-bold text-primary">
                ₹{Number(subTotal || 0).toLocaleString("en-IN")}
              </span>
            </div>

            <Button
              className="w-full mt-6 gap-2"
              onClick={paymentHandler}
              disabled={
                !method ||
                !address ||
                !cart ||
                cart.length === 0 ||
                loading
              }
            >
              {method === "online"
                ? "Pay Now"
                : method === "cod"
                ? "Place Order"
                : "Proceed to Payment"}

              <ArrowRight size={18} />
            </Button>

            <div className="flex items-center justify-center gap-2 mt-5 text-xs text-muted-foreground">
              <ShieldCheck size={15} className="text-green-600" />
              Secure checkout
            </div>

            <p className="text-xs text-center text-muted-foreground mt-3 leading-relaxed">
              Your order will be confirmed after successful payment
              verification or COD order creation.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Payment;
