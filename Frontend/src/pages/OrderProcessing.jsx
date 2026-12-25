
import React from "react";
import { Button } from "@/components/ui/button";
import {
  ShoppingBag,
  PackageCheck,
  Clock,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const OrderProcessing = () => {
  const navigate = useNavigate();

  return (
    <div className="qc-page flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-lg sm:p-10">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <ShoppingBag size={38} className="text-primary" />
        </div>

        <p className="mt-7 text-sm font-bold uppercase tracking-widest text-primary">
          NexCart Order Status
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-foreground">
          Check Your Order
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-muted-foreground">
          Your payment status and order confirmation are handled securely
          through checkout. Visit your orders page to check the latest status.
        </p>

        <div className="mt-8 space-y-4 rounded-2xl bg-muted/50 p-5 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <ShieldCheck size={20} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Payment verification
              </p>
              <p className="text-xs text-muted-foreground">
                Check your payment status in your orders.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <PackageCheck size={20} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Order confirmation
              </p>
              <p className="text-xs text-muted-foreground">
                View your order details and delivery status.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Clock size={20} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Order updates
              </p>
              <p className="text-xs text-muted-foreground">
                Track updates from your order history.
              </p>
            </div>
          </div>
        </div>

        <Button
          className="mt-8 h-12 w-full gap-2"
          onClick={() => navigate("/orders")}
        >
          View My Orders
          <ArrowRight size={18} />
        </Button>

        <button
          onClick={() => navigate("/")}
          className="mt-5 text-sm font-medium text-muted-foreground transition hover:text-primary"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
};

export default OrderProcessing;
