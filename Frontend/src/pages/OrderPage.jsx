
import Loading from "@/components/Loading";
import { Button } from "@/components/ui/button";
import { UserData } from "@/context/UserContext";
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Printer,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const getStatusStyle = (status) => {
  switch (status?.toLowerCase()) {
    case "delivered":
      return "bg-green-500/10 text-green-600";
    case "out for delivery":
      return "bg-purple-500/10 text-purple-600";
    case "shipped":
      return "bg-blue-500/10 text-blue-600";
    case "processing":
      return "bg-indigo-500/10 text-indigo-600";
    case "cancelled":
      return "bg-red-500/10 text-red-600";
    case "pending":
    default:
      return "bg-yellow-500/10 text-yellow-600";
  }
};

const formatDateTime = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const OrderPage = () => {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const { user } = UserData();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await axios.get(`${server}/api/order/${id}`, {
          headers: {
            token: Cookies.get("token"),
          },
        });

        setOrder(data);
      } catch (error) {
        console.log(error);
        toast.error(
          error.response?.data?.message || "Unable to fetch order details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="qc-page min-h-[70vh] flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="qc-page min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-5">
          <Package size={36} className="text-muted-foreground" />
        </div>

        <h1 className="text-2xl font-bold mb-2">Order Not Found</h1>

        <p className="text-sm text-muted-foreground mb-6">
          We couldn't find an order with this ID.
        </p>

        <Button onClick={() => navigate("/orders")}>
          Back to My Orders
        </Button>
      </div>
    );
  }

  const isOwner =
    user?._id === order.user?._id || user?.role === "admin";

  if (!isOwner) {
    return (
      <div className="qc-page min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-2xl font-bold text-destructive mb-3">
          Access Denied
        </h1>

        <p className="text-muted-foreground mb-5">
          This order does not belong to your account.
        </p>

        <Link to="/">
          <Button>Go to Home Page</Button>
        </Link>
      </div>
    );
  }

  const currentStatus = order.status || "Pending";
  const isCancelled = currentStatus.toLowerCase() === "cancelled";
  const statusHistory = Array.isArray(order.statusHistory)
    ? [...order.statusHistory].sort(
        (a, b) =>
          new Date(a.updatedAt || 0) - new Date(b.updatedAt || 0)
      )
    : [];

  const currentStatusIndex = ORDER_STATUSES.indexOf(currentStatus);

  const hasTrackingHistory = statusHistory.length > 0;

  return (
    <div className="qc-page min-h-[70vh] py-8 sm:py-12">
      <div className="qc-container max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-4 transition-colors"
            >
              <ArrowLeft size={16} />
              Back to My Orders
            </Link>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Order Details
            </h1>

            <p className="text-sm text-muted-foreground mt-1">
              Review your purchase and track your order progress.
            </p>
          </div>

          <Button
            variant="outline"
            className="gap-2 print:hidden"
            onClick={() => window.print()}
          >
            <Printer size={17} />
            Print Order
          </Button>
        </div>

        {/* Order Overview */}
        <section className="qc-card p-5 sm:p-6 mb-7">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <p className="text-xs text-muted-foreground mb-2">
                ORDER ID
              </p>

              <h2 className="text-sm sm:text-base font-bold break-all">
                #{order._id.toUpperCase()}
              </h2>

              <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                <CalendarDays size={15} />
                Placed on{" "}
                {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-2">
              <span
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold w-fit ${getStatusStyle(
                  currentStatus
                )}`}
              >
                {isCancelled ? (
                  <XCircle size={16} />
                ) : currentStatus.toLowerCase() === "delivered" ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <Clock size={16} />
                )}

                {currentStatus}
              </span>

              <p className="text-sm text-muted-foreground">
                {order.items?.length || 0} product(s)
              </p>
            </div>
          </div>
        </section>

        {/* Order Tracking */}
        <section className="qc-card p-5 sm:p-6 mb-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Truck size={21} className="text-primary" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                Track Your Order
              </h2>

              <p className="text-sm text-muted-foreground">
                Follow the progress of your NexCart order.
              </p>
            </div>
          </div>

          {isCancelled ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-red-500/10 flex items-center justify-center">
                  <XCircle className="text-red-500" size={24} />
                </div>

                <div>
                  <h3 className="font-semibold text-red-600">
                    Order Cancelled
                  </h3>

                  <p className="text-sm text-muted-foreground mt-1">
                    This order has been cancelled.
                  </p>
                </div>
              </div>

              {statusHistory.length > 0 && (
                <div className="mt-5 space-y-4">
                  {statusHistory
                    .filter(
                      (event) =>
                        event.status?.toLowerCase() === "cancelled"
                    )
                    .map((event, index) => (
                      <div
                        key={index}
                        className="border-t border-red-500/10 pt-4"
                      >
                        <p className="text-sm font-medium">
                          {event.message || "Order cancelled"}
                        </p>

                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDateTime(event.updatedAt)}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Progress bar */}
              <div className="mb-8">
                <div className="flex justify-between text-xs sm:text-sm text-muted-foreground mb-3">
                  <span>Order Progress</span>
                  <span>
                    {currentStatusIndex >= 0
                      ? `${currentStatusIndex + 1} of ${ORDER_STATUSES.length}`
                      : "In progress"}
                  </span>
                </div>

                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{
                      width: `${
                        currentStatusIndex >= 0
                          ? ((currentStatusIndex + 1) /
                              ORDER_STATUSES.length) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {hasTrackingHistory ? (
                <div className="space-y-0">
                  {statusHistory.map((event, index) => {
                    const isLast = index === statusHistory.length - 1;
                    const isDelivered =
                      event.status?.toLowerCase() === "delivered";

                    return (
                      <div key={index} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${
                              isLast
                                ? "bg-primary text-primary-foreground"
                                : "bg-green-500/10 text-green-600"
                            }`}
                          >
                            {isDelivered ? (
                              <CheckCircle2 size={19} />
                            ) : (
                              <Package size={18} />
                            )}
                          </div>

                          {!isLast && (
                            <div className="w-0.5 min-h-12 flex-1 bg-border" />
                          )}
                        </div>

                        <div className="pb-7 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-sm sm:text-base">
                              {event.status}
                            </h3>

                            {isLast && (
                              <span className="text-[10px] uppercase tracking-wide font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">
                                Latest Update
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-muted-foreground mt-1">
                            {event.message ||
                              `Your order status is ${event.status}.`}
                          </p>

                          <p className="text-xs text-muted-foreground mt-2">
                            {formatDateTime(event.updatedAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl bg-muted/50 p-5">
                  <div className="flex items-center gap-3 mb-2">
                    <Clock size={20} className="text-primary" />

                    <h3 className="font-semibold">
                      Tracking history unavailable
                    </h3>
                  </div>

                  <p className="text-sm text-muted-foreground leading-relaxed">
                    This order was placed before tracking history was
                    introduced. Its current status is{" "}
                    <span className="font-semibold text-foreground">
                      {currentStatus}
                    </span>
                    . New status updates will appear here.
                  </p>

                  <p className="text-xs text-muted-foreground mt-3">
                    Order placed: {formatDateTime(order.createdAt)}
                  </p>
                </div>
              )}
            </>
          )}

          <div className="mt-5 pt-4 border-t border-border flex items-start gap-2">
            <ShieldCheck
              size={17}
              className="text-green-600 shrink-0 mt-0.5"
            />

            <p className="text-xs text-muted-foreground leading-relaxed">
              Tracking information is updated when the NexCart admin
              changes your order status.
            </p>
          </div>
        </section>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-7 items-start">
          <div className="space-y-7">
            {/* Products */}
            <section className="qc-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-5">
                <Package size={20} className="text-primary" />
                Ordered Products
              </h2>

              <div className="space-y-5">
                {order.items?.map((item, index) => {
                  const productPrice = Number(
                    item.product?.price ?? item.price ?? 0
                  );

                  return (
                    <div
                      key={item._id || item.product?._id || index}
                      className="flex flex-col sm:flex-row gap-4 border-b border-border last:border-0 pb-5 last:pb-0"
                    >
                      <Link
                        to={
                          item.product?._id
                            ? `/product/${item.product._id}`
                            : "#"
                        }
                        className="h-24 w-24 shrink-0 rounded-xl bg-muted overflow-hidden"
                      >
                        <img
                          src={
                            item.product?.images?.[0]?.url ||
                            "https://placehold.co/200x200?text=Product"
                          }
                          alt={
                            item.product?.title ||
                            item.name ||
                            "Product"
                          }
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      <div className="flex-1">
                        <h3 className="font-semibold">
                          {item.product?.title ||
                            item.name ||
                            "Product unavailable"}
                        </h3>

                        <p className="text-sm text-muted-foreground mt-2">
                          Quantity: {item.quantity}
                        </p>

                        <p className="text-sm text-muted-foreground mt-1">
                          Unit Price: ₹
                          {productPrice.toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-xs text-muted-foreground">
                          Item Total
                        </p>

                        <p className="font-bold text-primary mt-1">
                          ₹
                          {(
                            productPrice * Number(item.quantity || 0)
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Shipping Information */}
            <section className="qc-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-5">
                <Truck size={20} className="text-primary" />
                Shipping Information
              </h2>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <MapPin
                    size={19}
                    className="text-primary shrink-0 mt-1"
                  />

                  <div>
                    <p className="text-sm font-medium">
                      Delivery Address
                    </p>

                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      {order.address}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <CreditCard
                    size={19}
                    className="text-primary shrink-0 mt-1"
                  />

                  <div>
                    <p className="text-sm font-medium">
                      Contact Number
                    </p>

                    <p className="text-sm text-muted-foreground mt-1">
                      {order.phone}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <ShieldCheck
                    size={19}
                    className="text-primary shrink-0 mt-1"
                  />

                  <div>
                    <p className="text-sm font-medium">
                      Customer Account
                    </p>

                    <p className="text-sm text-muted-foreground mt-1">
                      {order.user?.email || "Guest"}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Payment Summary */}
          <aside className="qc-card p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold mb-5">
              Payment Summary
            </h2>

            <div className="space-y-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">
                  Total Items
                </span>

                <span className="font-medium">
                  {order.items?.length || 0}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">
                  Payment Method
                </span>

                <span className="font-medium uppercase">
                  {order.method}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">
                  Payment Status
                </span>

                <span
                  className={
                    order.paidAt
                      ? "text-green-600 font-semibold"
                      : "text-yellow-600 font-semibold"
                  }
                >
                  {order.paidAt ? "Paid" : "Pending / COD"}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">
                  Paid At
                </span>

                <span className="font-medium text-right">
                  {order.paidAt
                    ? new Date(order.paidAt).toLocaleDateString("en-IN")
                    : "Not applicable"}
                </span>
              </div>
            </div>

            <div className="border-t border-border my-5" />

            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">Order Total</span>

              <span className="text-2xl font-bold text-primary">
                ₹
                {Number(order.subTotal || 0).toLocaleString("en-IN")}
              </span>
            </div>

            <div className="mt-5 p-3 rounded-lg bg-muted/70">
              <div className="flex items-start gap-2">
                <ShieldCheck
                  size={17}
                  className="text-green-600 shrink-0 mt-0.5"
                />

                <p className="text-xs text-muted-foreground leading-relaxed">
                  Your order information is securely available in your
                  NexCart account.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full mt-5 gap-2 print:hidden"
              onClick={() => navigate("/orders")}
            >
              <ArrowLeft size={16} />
              Back to Orders
            </Button>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
