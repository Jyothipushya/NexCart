
import React from "react";
import { ShoppingBag } from "lucide-react";

const Loading = () => {
  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center gap-5">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-primary/15 border-t-primary" />

        <ShoppingBag
          size={25}
          className="text-primary"
          strokeWidth={2}
        />
      </div>

      <div className="text-center">
        <p className="text-sm font-semibold text-foreground">
          Loading NexCart
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Please wait a moment...
        </p>
      </div>
    </div>
  );
};

export default Loading;
