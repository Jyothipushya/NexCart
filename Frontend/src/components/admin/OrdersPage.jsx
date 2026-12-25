
import { server } from "@/main";
import axios from "axios";
import Cookies from "js-cookie";
import React, { useEffect, useState } from "react";

import { Input } from "../ui/input";
import { Button } from "../ui/button";
import Loading from "../Loading";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

import {
  Search,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle2,
  Eye,
  RefreshCw,
  Package,
} from "lucide-react";

import { Link } from "react-router-dom";
import moment from "moment";
import toast from "react-hot-toast";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingOrder, setUpdatingOrder] = useState(null);

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      const { data } = await axios.get(
        `${server}/api/order/admin/all`,
        {
          headers: {
            token: Cookies.get("token"),
          },
        }
      );

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch orders error:", error);

      toast.error(
        error.response?.data?.message || "Unable to fetch orders"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update order status
  const updateOrderStatus = async (orderId, status) => {
    if (updatingOrder) return;

    setUpdatingOrder(orderId);

    try {
      const { data } = await axios.post(
        `${server}/api/order/${orderId}`,
        { status },
        {
          headers: {
            token: Cookies.get("token"),
          },
        }
      );

      toast.success(
        data.message || "Order status updated successfully"
      );

      await fetchOrders();
    } catch (error) {
      console.error("Update order status error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to update order status"
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  // Search orders
  const filteredOrders = orders.filter((order) => {
    const email = order.user?.email || "";
    const orderId = order._id || "";
    const searchValue = search.trim().toLowerCase();

    return (
      email.toLowerCase().includes(searchValue) ||
      orderId.toLowerCase().includes(searchValue)
    );
  });

  // Order statistics
  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const shippedOrders = orders.filter(
    (order) =>
      order.status === "Shipped" ||
      order.status === "Out for Delivery"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  // Status styles
  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";

      case "Processing":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20";

      case "Shipped":
        return "bg-indigo-500/10 text-indigo-600 border-indigo-500/20";

      case "Out for Delivery":
        return "bg-purple-500/10 text-purple-600 border-purple-500/20";

      case "Delivered":
        return "bg-green-500/10 text-green-600 border-green-500/20";

      case "Cancelled":
        return "bg-red-500/10 text-red-600 border-red-500/20";

      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShoppingBag className="h-7 w-7" />
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Order Management
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Monitor customer orders and manage their delivery status.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={fetchOrders}
          disabled={loading}
          className="gap-2 rounded-xl"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh Orders
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Package className="h-5 w-5" />
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Total Orders
          </p>

          <h3 className="mt-1 text-3xl font-bold">
            {totalOrders}
          </h3>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-500/10 text-yellow-600">
            <Clock className="h-5 w-5" />
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Pending Orders
          </p>

          <h3 className="mt-1 text-3xl font-bold">
            {pendingOrders}
          </h3>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
            <Truck className="h-5 w-5" />
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Shipped / Out for Delivery
          </p>

          <h3 className="mt-1 text-3xl font-bold">
            {shippedOrders}
          </h3>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500/10 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Delivered Orders
          </p>

          <h3 className="mt-1 text-3xl font-bold">
            {deliveredOrders}
          </h3>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border p-5 sm:p-6">
          <div>
            <h3 className="text-lg font-bold">All Orders</h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Search orders and update their delivery progress.
            </p>
          </div>

          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Search by customer email or order ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 rounded-xl pl-10"
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Showing {filteredOrders.length} of {totalOrders} orders
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loading />
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="whitespace-nowrap px-5">
                    Order ID
                  </TableHead>

                  <TableHead className="whitespace-nowrap">
                    Customer
                  </TableHead>

                  <TableHead className="whitespace-nowrap">
                    Total
                  </TableHead>

                  <TableHead className="whitespace-nowrap">
                    Status
                  </TableHead>

                  <TableHead className="whitespace-nowrap">
                    Date
                  </TableHead>

                  <TableHead className="whitespace-nowrap">
                    Update Status
                  </TableHead>

                  <TableHead className="whitespace-nowrap">
                    Details
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredOrders.map((order) => {
                  const isFinalStatus = [
                    "Delivered",
                    "Cancelled",
                  ].includes(order.status);

                  return (
                    <TableRow
                      key={order._id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <TableCell className="px-5">
                        <span className="font-mono text-xs font-semibold">
                          #{order._id?.slice(-8).toUpperCase()}
                        </span>
                      </TableCell>

                      <TableCell>
                        <div className="max-w-[200px]">
                          <p className="truncate text-sm font-medium">
                            {order.user?.email || "Unknown customer"}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <span className="font-semibold">
                          ₹
                          {Number(order.subTotal || 0).toLocaleString(
                            "en-IN"
                          )}
                        </span>
                      </TableCell>

                      <TableCell>
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </TableCell>

                      <TableCell>
                        <div className="whitespace-nowrap">
                          <p className="text-sm font-medium">
                            {moment(order.createdAt).format("DD MMM YYYY")}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {moment(order.createdAt).format("hh:mm A")}
                          </p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <select
                          value={order.status}
                          disabled={
                            updatingOrder === order._id ||
                            isFinalStatus
                          }
                          onChange={(e) =>
                            updateOrderStatus(order._id, e.target.value)
                          }
                          className="h-9 w-[160px] rounded-lg border border-input bg-background px-2 text-xs font-medium outline-none transition focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {updatingOrder === order._id && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Updating...
                          </p>
                        )}

                        {isFinalStatus && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Final status
                          </p>
                        )}
                      </TableCell>

                      <TableCell>
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="h-9 gap-2 rounded-lg"
                        >
                          <Link to={`/order/${order._id}`}>
                            <Eye className="h-4 w-4" />
                            View
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <ShoppingBag className="h-8 w-8" />
            </div>

            <h3 className="text-lg font-bold">
              {search ? "No Matching Orders" : "No Orders Yet"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              {search
                ? "Try searching with a different email address or order ID."
                : "Customer orders will appear here when someone places an order."}
            </p>

            {search && (
              <Button
                variant="outline"
                className="mt-4 rounded-xl"
                onClick={() => setSearch("")}
              >
                Clear Search
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
