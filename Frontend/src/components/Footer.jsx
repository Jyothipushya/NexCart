
import React from "react";
import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";

const Footer = () => {
  const footerLinks = [
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms" },
  ];

  const socialLinks = [
    { icon: Facebook, label: "Facebook" },
    { icon: Twitter, label: "Twitter" },
    { icon: Instagram, label: "Instagram" },
    { icon: Youtube, label: "YouTube" },
  ];

  return (
    <footer className="mt-12 border-t border-border bg-card">
      <div className="qc-container py-12">

        {/* Main footer */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white shadow-md">
                <ShoppingBag size={23} />
              </div>

              <span className="text-2xl font-extrabold tracking-tight text-foreground">
                Nex<span className="text-primary">Cart</span>
              </span>
            </div>

            <p className="mt-5 max-w-xs text-sm leading-7 text-muted-foreground">
              Your one-stop shop for everything you need. Discover great
              products and enjoy a simple, convenient shopping experience.
            </p>

            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:gap-3"
            >
              Back to top <ArrowUpRight size={16} />
            </button>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-base font-bold text-foreground">
              Quick Links
            </h3>

            <ul className="mt-5 space-y-4">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-muted-foreground transition hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social links */}
          <div>
            <h3 className="text-base font-bold text-foreground">
              Stay Connected
            </h3>

            <p className="mt-5 text-sm leading-6 text-muted-foreground">
              Follow NexCart for updates, new arrivals and more.
            </p>

            <div className="mt-5 flex gap-3">
              {socialLinks.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  onClick={(event) => event.preventDefault()}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-white"
                >
                  <Icon size={19} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} NexCart. All rights reserved.
          </p>

          <p className="text-sm text-muted-foreground">
            Made with <span className="text-red-500">♥</span> for a better
            shopping experience.
          </p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
