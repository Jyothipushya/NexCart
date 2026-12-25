
import React from "react";
import { Button } from "./ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

const Hero = ({ navigate }) => {
  return (
    <section className="relative mx-auto mt-5 w-[94%] max-w-[1450px] overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900">

      {/* Background decorations */}
      <div className="hero-glow absolute -right-24 -top-32 h-96 w-96 rounded-full bg-blue-500/30 blur-3xl" />
      <div className="absolute -bottom-40 right-1/3 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="absolute left-1/3 top-0 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="relative grid min-h-[520px] items-center gap-10 px-6 py-14 sm:px-12 sm:py-16 lg:grid-cols-2 lg:px-20">

        {/* Left content */}
        <div className="z-10 text-white">

          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-blue-200 backdrop-blur">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            Your everyday shopping destination
          </span>

          <h1 className="hero-text mt-7 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Find what you love.
            <span className="mt-2 block bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
              Shop with joy.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-slate-300 sm:text-lg">
            Discover amazing products, explore new collections,
            and enjoy a simple shopping experience with NexCart.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Button
              onClick={() => navigate("/products")}
              size="lg"
              className="animated-button rounded-xl bg-primary px-8 py-6 text-base font-semibold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500"
            >
              Shop Now <ArrowRight className="ml-2 h-5 w-5" />
            </Button>

            <Button
              onClick={() => navigate("/products")}
              size="lg"
              variant="outline"
              className="rounded-xl border-white/30 bg-white/10 px-8 py-6 text-base text-white hover:bg-white hover:text-slate-900"
            >
              Explore Products
            </Button>
          </div>

          {/* Highlights */}
          <div className="mt-12 flex flex-wrap gap-8 border-t border-white/15 pt-7">
            <div>
              <p className="text-2xl font-bold">Easy</p>
              <p className="mt-1 text-sm text-slate-400">Shopping</p>
            </div>
            <div>
              <p className="text-2xl font-bold">Quick</p>
              <p className="mt-1 text-sm text-slate-400">Experience</p>
            </div>
            <div>
              <p className="text-2xl font-bold">Secure</p>
              <p className="mt-1 text-sm text-slate-400">Checkout</p>
            </div>
          </div>
        </div>

        {/* Right visual */}
        <div className="floating relative mx-auto flex h-[330px] w-full max-w-md items-center justify-center sm:h-[400px]">

          <div className="absolute h-64 w-64 rounded-full border border-white/10 sm:h-80 sm:w-80" />
          <div className="absolute h-52 w-52 rounded-full border border-white/10 sm:h-64 sm:w-64" />

          <div className="relative z-10 w-[85%] rotate-[-4deg] rounded-3xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-xl sm:p-7">

            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white">
               NexCart Collection
              </span>
              <span className="flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-xs text-emerald-300">
                <Sparkles size={12} />
                Explore
              </span>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4">

              <div className="rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-700 p-5">
                <div className="text-5xl">👟</div>
                <p className="mt-5 font-semibold text-white">Fashion</p>
                <p className="mt-1 text-xs text-white/80">Style your way</p>
              </div>

              <div className="mt-7 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-700 p-5">
                <div className="text-5xl">🎧</div>
                <p className="mt-5 font-semibold text-white">Electronics</p>
                <p className="mt-1 text-xs text-white/80">Upgrade your life</p>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 p-5">
                <div className="text-5xl">⌚</div>
                <p className="mt-5 font-semibold text-white">Accessories</p>
                <p className="mt-1 text-xs text-white/80">Little details</p>
              </div>

              <div className="mt-7 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 p-5">
                <div className="text-5xl">🛍️</div>
                <p className="mt-5 font-semibold text-white">More to love</p>
                <p className="mt-1 text-xs text-white/80">Discover today</p>
              </div>

            </div>
          </div>

          {/* Floating notification */}
          <div className="absolute -right-1 top-8 z-20 rounded-2xl bg-white px-4 py-3 shadow-xl sm:right-0">
            <p className="text-sm font-bold text-gray-900">
              Hello, Shopper!
            </p>
            <p className="text-xs text-gray-500">
              Your next find awaits ✨
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
