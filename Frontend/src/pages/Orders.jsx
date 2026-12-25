
import Loading from "@/components/Loading";
import { Button } from "@/components/ui/button";
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import {
  ArrowRight,
  CalendarDays,
  Package,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axios.get(`${server}/api/order/all`, {
          headers: {
            token: Cookies.get("token"),
          },
        });

        setOrders(data.orders || []);
      } catch (error) {
        console.log(error);
        toast.error(
          error.response?.data?.message || "Unable to fetch your orders"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-green-500/10 text-green-600";

      case "shipped":
        return "bg-blue-500/10 text-blue-600";

      case "processing":
        return "bg-purple-500/10 text-purple-600";

      case "cancelled":
        return "bg-red-500/10 text-red-600";

      case "pending":
      default:
        return "bg-yellow-500/10 text-yellow-600";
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
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <ShoppingBag size={24} />
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                My Orders
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Track and manage your purchases.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            className="gap-2"
            onClick={() => navigate("/products")}
          >
            <ShoppingCart size={17} />
            Continue Shopping
          </Button>
        </div>

        {/* Order Count */}
        {orders.length > 0 && (
          <div className="qc-card p-4 mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Your Purchase History
              </p>
              <p className="text-xl font-bold mt-1">
                {orders.length} {orders.length === 1 ? "Order" : "Orders"}
              </p>
            </div>

            <div className="h-11 w-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Package size={22} />
            </div>
          </div>
        )}

        {/* Empty Orders */}
        {orders.length === 0 ? (
          <div className="qc-card py-16 px-5 text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-5">
              <ShoppingBag
                size={36}
                className="text-muted-foreground"
              />
            </div>

            <h2 className="text-xl font-bold mb-2">
              No Orders Yet
            </h2>

            <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
              You haven't placed any orders yet. Explore our products and
              find something you love!
            </p>

            <Button
              onClick={() => navigate("/products")}
              className="gap-2"
            >
              Start Shopping
              <ArrowRight size={17} />
            </Button>
          </div>
        ) : (
          /* Orders Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="qc-card p-5 hover:shadow-lg transition-all duration-200 flex flex-col"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Package size={21} />
                  </div>

                  <span
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getStatusStyle(
                      order.status
                    )}`}
                  >
                    {order.status || "Pending"}
                  </span>
                </div>

                <div className="mb-5">
                  <p className="text-xs text-muted-foreground mb-1">
                    ORDER ID
                  </p>

                  <h3
                    className="font-semibold text-sm break-all"
                    title={order._id}
                  >
                    #{order._id.toUpperCase()}
                  </h3>
                </div>

                <div className="space-y-3 border-t border-border pt-4 flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <Package size={15} />
                      Total Items
                    </span>

                    <span className="font-medium">
                      {order.items?.length || 0}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Subtotal
                    </span>

                    <span className="font-semibold">
                      ₹
                      {Number(order.subTotal || 0).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <CalendarDays size={15} />
                      Placed On
                    </span>

                    <span className="font-medium">
                      {new Date(order.createdAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </span>
                  </div>
                </div>

                <Button
                  className="w-full mt-5 gap-2"
                  onClick={() => navigate(`/order/${order._id}`)}
                >
                  View Order Details
                  <ArrowRight size={17} />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
