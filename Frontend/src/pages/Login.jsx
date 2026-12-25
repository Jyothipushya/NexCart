
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserData } from "@/context/UserContext";
import {
  Loader,
  ShoppingBag,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Truck,
  Headphones,
} from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const { loginUser, registerUser, btnLoading } = UserData();

  const submitHandler = (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) return;

    if (isRegistering) {
      registerUser(email.trim(), password, navigate);
    } else {
      loginUser(email.trim(), password, navigate);
    }
  };

  return (
    <div className="qc-page flex min-h-[85vh] items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl lg:grid-cols-2">

        {/* Left branding section */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-white lg:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-blue-300/20 blur-2xl" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <ShoppingBag size={27} />
              </div>
              <span className="text-2xl font-extrabold tracking-tight">
                NexCart
              </span>
            </Link>

            <div className="mt-24">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">
                Shopping made simple
              </p>

              <h1 className="mt-4 text-4xl font-extrabold leading-tight">
                Everything you love,
                <br />
                all in one place.
              </h1>

              <p className="mt-5 max-w-sm text-base leading-7 text-blue-100">
                Discover amazing products, enjoy a smooth shopping experience
                and get everything you need with NexCart .
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-5">
            {[
              {
                icon: ShieldCheck,
                title: "Secure shopping",
                description: "Your account and orders stay protected.",
              },
              {
                icon: Truck,
                title: "Easy ordering",
                description: "A convenient way to shop your favorites.",
              },
              {
                icon: Headphones,
                title: "Simple experience",
                description: "Everything you need, in one place.",
              },
            ].map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Icon size={21} />
                </div>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-blue-100">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form section */}
        <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary lg:hidden"
          >
            <ShoppingBag size={19} />
            NexCart
          </Link>

          <div className="mb-8">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShoppingBag size={27} />
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
              {isRegistering ? "Create your account" : "Welcome back!"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {isRegistering
                ? "Join NexCart and start discovering great products."
                : "Sign in to your account and continue shopping."}
            </p>
          </div>

          <form onSubmit={submitHandler} className="space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className="h-12 pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="h-12 px-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={
                    isRegistering ? "new-password" : "current-password"
                  }
                  minLength={isRegistering ? 8 : undefined}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-primary"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {isRegistering && (
                <p className="text-xs text-muted-foreground">
                  Use at least 8 characters for your password.
                </p>
              )}
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="h-12 w-full gap-2 text-base font-semibold shadow-md"
              disabled={btnLoading}
            >
              {btnLoading ? (
                <>
                  <Loader size={19} className="animate-spin" />
                  Please wait...
                </>
              ) : (
                <>
                  {isRegistering ? "Create Account" : "Sign In"}
                  <ArrowRight size={18} />
                </>
              )}
            </Button>
          </form>

          {/* Switch login/register */}
          <div className="mt-7 text-center">
            <p className="text-sm text-muted-foreground">
              {isRegistering
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setPassword("");
                  setShowPassword(false);
                }}
                className="ml-2 font-bold text-primary transition hover:underline"
              >
                {isRegistering ? "Sign in" : "Create account"}
              </button>
            </p>
          </div>

          <div className="mt-8 border-t border-border pt-6 text-center">
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground transition hover:text-primary"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
