
import React from "react";
import { Link } from "react-router-dom";
import {
  Button,
} from "@/components/ui/button";
import {
  Home,
  Search,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";

const NotFound = () => {
  return (
    <div className="qc-page flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl text-center">

        {/* Error illustration */}
        <div className="relative mx-auto flex h-56 w-56 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-primary/5" />
          <div className="absolute inset-5 rounded-full border border-dashed border-primary/20" />

          <div className="relative flex h-32 w-32 items-center justify-center rounded-3xl bg-primary/10 shadow-sm">
            <ShoppingBag
              size={65}
              strokeWidth={1.5}
              className="text-primary"
            />

            <span className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-full border-4 border-card bg-primary text-lg font-extrabold text-white">
              !
            </span>
          </div>
        </div>

        {/* Error message */}
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-primary">
          Error 404
        </p>

        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Page Not Found
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
          Oops! The page you're looking for doesn't exist, may have been moved,
          or the link might be incorrect.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild className="h-12 gap-2 px-6">
            <Link to="/">
              <Home size={18} />
              Back to Home
            </Link>
          </Button>

          <Button asChild variant="outline" className="h-12 gap-2 px-6">
            <Link to="/products">
              <Search size={18} />
              Explore Products
            </Link>
          </Button>
        </div>

        <p className="mt-8 text-xs text-muted-foreground">
          <ArrowLeft size={13} className="mr-1 inline" />
          Don't worry, let's get you back on track!
        </p>
      </div>
    </div>
  );
};

export default NotFound;
