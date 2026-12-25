
import React, { useEffect } from "react";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import { ProductData } from "@/context/ProductContext";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Heart, ShieldCheck, Truck, Sparkles } from "lucide-react";

const categories = [
  { name: "Fashion", icon: "👕", color: "from-pink-50 to-rose-100" },
  { name: "Electronics", icon: "🎧", color: "from-blue-50 to-indigo-100" },
  { name: "Accessories", icon: "⌚", color: "from-amber-50 to-orange-100" },
  { name: "Lifestyle", icon: "🛋️", color: "from-emerald-50 to-teal-100" },
  { name: "Beauty", icon: "✨", color: "from-purple-50 to-fuchsia-100" },
  { name: "More", icon: "🛍️", color: "from-slate-100 to-gray-200" },
];

const benefits = [
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Get your favorite products delivered right to your doorstep.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Shopping",
    description: "Enjoy a safe and secure shopping experience.",
  },
  {
    icon: Sparkles,
    title: "Quality Products",
    description: "Discover products selected for everyday life.",
  },
  {
    icon: Heart,
    title: "Customer First",
    description: "We're here to make your shopping journey enjoyable.",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const { loading, products, newProd } = ProductData();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    const elements = document.querySelectorAll(".scroll-reveal");
    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const latestProducts =
    newProd && newProd.length > 0 ? newProd : [];

  const featuredProducts =
    products && products.length > 0 ? products.slice(0, 4) : [];

  const actualCategories = [
    ...new Set(
      (products || [])
        .map((product) => product.category)
        .filter(Boolean)
    ),
  ];

  return (
    <main className="qc-page min-h-screen overflow-hidden">

      {/* HERO */}
      <Hero navigate={navigate} />

      {/* TRUST STRIP */}
      <section className="qc-container scroll-reveal grid grid-cols-2 gap-4 py-10 sm:grid-cols-4">
        {[
          ["✦", "Quality Products"],
          ["♡", "Customer First"],
          ["↗", "Easy Shopping"],
          ["✓", "Secure Experience"],
        ].map(([icon, label], index) => (
          <div
            key={label}
            className="fade-up flex items-center justify-center gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <span className="text-2xl font-bold text-primary">{icon}</span>
            <span className="text-center text-sm font-semibold text-foreground">
              {label}
            </span>
          </div>
        ))}
      </section>

      {/* CATEGORIES */}
      <section className="qc-container scroll-reveal qc-section">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
              Explore collections
            </p>
            <h2 className="qc-section-title mt-2">
              Shop by category
            </h2>
            <p className="qc-section-subtitle mt-2">
              Find something special for every part of your life.
            </p>
          </div>

          <button
            onClick={() => navigate("/products")}
            className="inline-flex items-center gap-2 font-semibold text-primary transition hover:gap-3"
          >
            View all products <ArrowRight size={17} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => (
            <button
              key={category.name}
              onClick={() => navigate("/products")}
              className={`fade-up group rounded-3xl border border-border/60 bg-gradient-to-br ${category.color} p-5 text-left transition duration-300 hover:-translate-y-2 hover:shadow-lg`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 text-4xl shadow-sm transition duration-300 group-hover:rotate-6 group-hover:scale-110">
                {category.icon}
              </span>
              <p className="mt-5 font-bold text-gray-800">
                {category.name}
              </p>
              <p className="mt-1 text-xs text-gray-600">
                Explore collection →
              </p>
            </button>
          ))}
        </div>

        {actualCategories.length > 0 && (
          <p className="mt-5 text-xs text-muted-foreground">
            Your store currently has {actualCategories.length} product categories.
          </p>
        )}
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="qc-container scroll-reveal qc-section">
        <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 px-7 py-12 text-white shadow-lg sm:px-14 sm:py-16">
          <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border-[40px] border-white/10" />
          <div className="absolute -bottom-32 right-1/3 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-widest">
              Discover something new
            </span>

            <h2 className="mt-6 text-3xl font-extrabold leading-tight sm:text-5xl">
              Your next favorite
              <span className="block text-blue-200">
                find is waiting.
              </span>
            </h2>

            <p className="mt-5 max-w-lg leading-7 text-blue-100">
              Explore our collection and find products that make your
              everyday shopping more exciting.
            </p>

            <button
              onClick={() => navigate("/products")}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-blue-700 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-blue-50"
            >
              Start Shopping <ArrowRight size={18} />
            </button>
          </div>

          <div className="absolute bottom-5 right-10 hidden rotate-12 text-[150px] opacity-20 lg:block">
            🛍️
          </div>
        </div>
      </section>

      {/* LATEST PRODUCTS */}
      <section className="qc-container scroll-reveal qc-section">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
              Fresh arrivals
            </p>
            <h2 className="qc-section-title mt-2">
              Latest products
            </h2>
            <p className="qc-section-subtitle mt-2">
              Take a look at what's new in NexCart.
            </p>
          </div>

          <button
            onClick={() => navigate("/products")}
            className="inline-flex items-center gap-2 font-semibold text-primary transition hover:gap-3"
          >
            Shop all <ArrowRight size={17} />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl bg-muted"
              />
            ))}
          </div>
        ) : latestProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {latestProducts.map((product) => (
              <div key={product._id} className="product-reveal">
                <ProductCard product={product} latest="yes" />
              </div>
            ))}
          </div>
        ) : (
          <div className="qc-card border-dashed py-16 text-center">
            <span className="text-5xl">🛍️</span>
            <h3 className="mt-4 text-xl font-bold text-foreground">
              Products are coming soon!
            </h3>
            <p className="mt-2 text-muted-foreground">
              Once products are added to your store, they will appear here.
            </p>
            <button
              onClick={() => navigate("/products")}
              className="mt-5 font-semibold text-primary"
            >
              Explore store →
            </button>
          </div>
        )}
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="qc-container scroll-reveal qc-section">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
            Handpicked for you
          </p>
          <h2 className="qc-section-title mt-2">
            Featured collection
          </h2>
          <p className="qc-section-subtitle mt-2">
            Explore more products from our collection.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl bg-muted"
              />
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <div key={product._id} className="product-reveal">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="qc-card p-10 text-center text-muted-foreground">
            More products will appear here when you add them to your store.
          </div>
        )}
      </section>

      {/* WHY NEXCART */}
      <section className="qc-container scroll-reveal qc-section">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
            The NexCart experience
          </p>
          <h2 className="qc-section-title mt-3">
            Shopping made better.
          </h2>
          <p className="qc-section-subtitle mt-4 leading-7">
            We want your shopping experience to be simple, enjoyable
            and convenient.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="fade-up qc-card p-7 transition duration-300 hover:-translate-y-2 hover:shadow-lg"
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon size={27} />
                </span>
                <h3 className="mt-6 text-lg font-bold text-foreground">
                  {benefit.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="qc-container scroll-reveal qc-section pb-16">
        <div className="flex flex-col items-center justify-between gap-6 rounded-[30px] bg-slate-900 px-8 py-12 text-center text-white sm:flex-row sm:px-14 sm:text-left">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">
              Ready to explore?
            </p>
            <h2 className="mt-3 text-3xl font-extrabold">
              Make every find special.
            </h2>
            <p className="mt-2 text-slate-400">
              Your shopping journey starts with NexCart.
            </p>
          </div>

          <button
            onClick={() => navigate("/products")}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-8 py-4 font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:brightness-110"
          >
            Explore NexCart <ArrowRight size={18} />
          </button>
        </div>
      </section>

    </main>
  );
};

export default Home;
