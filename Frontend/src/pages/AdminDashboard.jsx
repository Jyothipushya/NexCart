
import HomePage from "@/components/admin/HomePage";
import InfoPage from "@/components/admin/InfoPage";
import OrdersPage from "@/components/admin/OrdersPage";
import { Button } from "@/components/ui/button";
import { UserData } from "@/context/UserContext";
import {
  Home,
  Info,
  Menu,
  ShoppingBag,
  X,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import React, { useState } from "react";
import { Navigate } from "react-router-dom";

const AdminDashboard = () => {
  const [selectedPage, setSelectedPage] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user } = UserData();

  // Protect admin dashboard
  if (!user || user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  const menuItems = [
    {
      id: "home",
      label: "Dashboard",
      icon: Home,
      description: "Overview",
    },
    {
      id: "orders",
      label: "Orders",
      icon: ShoppingBag,
      description: "Manage orders",
    },
    {
      id: "info",
      label: "Information",
      icon: Info,
      description: "Store information",
    },
  ];

  const handlePageChange = (page) => {
    setSelectedPage(page);
    setSidebarOpen(false);
  };

  const renderPageContent = () => {
    switch (selectedPage) {
      case "home":
        return <HomePage />;

      case "orders":
        return <OrdersPage />;

      case "info":
        return <InfoPage />;

      default:
        return <HomePage />;
    }
  };

  const currentPage = menuItems.find(
    (item) => item.id === selectedPage
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-[270px] flex-col
          border-r border-border bg-card
          shadow-xl transition-transform duration-300
          lg:translate-x-0
          ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
              <LayoutDashboard className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight">
              NexCart
              </h1>
              <p className="text-xs text-muted-foreground">
                Administration
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Admin profile */}
        <div className="mx-4 mt-6 rounded-xl border border-border bg-muted/50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user.name || "Administrator"}
              </p>
              <p className="text-xs text-muted-foreground">
                Admin Account
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-7">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Main Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = selectedPage === item.id;

              return (
                <Button
                  key={item.id}
                  variant="ghost"
                  onClick={() => handlePageChange(item.id)}
                  className={`
                    h-auto w-full justify-start gap-3 rounded-xl px-4 py-3
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md hover:bg-primary/90 hover:text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }
                  `}
                >
                  <Icon className="h-5 w-5 shrink-0" />

                  <div className="flex flex-col items-start">
                    <span className="text-sm font-semibold">
                      {item.label}
                    </span>

                    <span
                      className={`text-xs ${
                        isActive
                          ? "text-primary-foreground/75"
                          : "text-muted-foreground"
                      }`}
                    >
                      {item.description}
                    </span>
                  </div>
                </Button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar footer */}
        <div className="border-t border-border p-5">
          <div className="rounded-xl bg-muted/50 p-3 text-center">
            <p className="text-xs font-medium text-muted-foreground">
              NexCart Admin Panel
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Manage your store efficiently
            </p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen lg:pl-[270px]">
        {/* Top header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div>
              <h2 className="text-lg font-bold sm:text-xl">
                {currentPage?.label || "Dashboard"}
              </h2>

              <p className="hidden text-xs text-muted-foreground sm:block">
                Welcome to your NexCart administration panel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            <span className="text-xs font-medium text-muted-foreground">
              Admin
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {renderPageContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
