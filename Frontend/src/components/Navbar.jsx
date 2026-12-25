
import React from "react";
import {
  Heart,
  LogIn,
  ShoppingCart,
  User,
  Home,
  Package,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

import { ModeToggle } from "./mode-toggle";
import { UserData } from "@/context/UserContext";
import { CartData } from "@/context/CartContext";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { isAuth, logoutUser, user } = UserData();
  const { totalItem, setTotalItem } = CartData();

  const logoutHandler = () => {
    setMobileMenuOpen(false);
    logoutUser(navigate, setTotalItem);
  };

  const navigateTo = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname === path ||
      location.pathname.startsWith(`${path}/`);
  };

  const navItems = [
    { label: "Home", path: "/", icon: Home },
    { label: "Products", path: "/products", icon: Package },
    { label: "Wishlist", path: "/wishlist", icon: Heart },
    { label: "Cart", path: "/cart", icon: ShoppingCart },
  ];

  const navItemClass = (path) =>
    `relative flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
      isActive(path)
        ? "bg-primary text-primary-foreground shadow-sm"
        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
    }`;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-xl">

      <div className="qc-container">

        <div className="flex min-h-[76px] items-center justify-between gap-4">

          {/* Logo */}
          <button
            onClick={() => navigateTo("/")}
            className="flex shrink-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-xl font-extrabold text-primary-foreground shadow-md">
              N
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Nex<span className="text-primary">Cart</span>
              </h1>

              <p className="text-[9px] font-semibold tracking-[0.2em] text-muted-foreground">
                SHOP SMARTER
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map(({ label, path, icon: Icon }) => (
              <button
                key={path}
                onClick={() => navigateTo(path)}
                className={navItemClass(path)}
              >
                <Icon size={17} />

                {label}

                {path === "/cart" && totalItem > 0 && (
                  <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {totalItem}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2">

            {/* Account Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-accent hover:text-accent-foreground">
                  <User size={18} />

                  <span className="hidden sm:inline">
                    {isAuth ? "Account" : "Login"}
                  </span>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">

                <DropdownMenuLabel>
                  {isAuth ? "My Account" : "Welcome to NexCart"}
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                {!isAuth ? (
                  <DropdownMenuItem onClick={() => navigateTo("/login")}>
                    <LogIn className="mr-2 h-4 w-4" />
                    Login
                  </DropdownMenuItem>
                ) : (
                  <>
                    <DropdownMenuItem onClick={() => navigateTo("/orders")}>
                      <Package className="mr-2 h-4 w-4" />
                      Your Orders
                    </DropdownMenuItem>

                    {user?.role === "admin" && (
                      <DropdownMenuItem
                        onClick={() => navigateTo("/admin/dashboard")}
                      >
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Admin Dashboard
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={logoutHandler}
                      className="text-destructive focus:text-destructive"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Theme Toggle */}
            <ModeToggle />

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border transition-colors hover:bg-accent lg:hidden"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="grid grid-cols-2 gap-2 border-t border-border py-4 lg:hidden">
            {navItems.map(({ label, path, icon: Icon }) => (
              <button
                key={path}
                onClick={() => navigateTo(path)}
                className={navItemClass(path)}
              >
                <Icon size={17} />
                {label}

                {path === "/cart" && totalItem > 0 && (
                  <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {totalItem}
                  </span>
                )}
              </button>
            ))}
          </nav>
        )}

      </div>
    </header>
  );
};

export default Navbar;
