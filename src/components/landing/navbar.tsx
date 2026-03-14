"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Zap } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Workspace", href: "#workspace" },
  { label: "Analytics", href: "#analytics" },
  { label: "Platforms", href: "#platforms" },
  { label: "Roadmap", href: "#roadmap" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed left-0 right-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-white/[0.05] bg-[hsl(240,4%,5%)]/95 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-violet-600 transition-colors duration-200 group-hover:bg-violet-500">
              <Zap className="h-4 w-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display text-[15px] font-medium tracking-tight text-white">
              CreatorForge
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden items-center gap-2 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="rounded-md px-3 py-2 text-sm text-slate-400 font-medium transition-colors hover:bg-white/[0.04] hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-3 md:flex">
            <a
              href="/dashboard"
              className="text-[13px] font-medium text-slate-400 hover:text-white transition-colors px-3 py-2"
            >
              Log in
            </a>
            <a
              href="/dashboard"
              className={cn(buttonVariants({ variant: "default", size: "sm" }), "bg-foreground text-black hover:bg-foreground/90 h-9 px-4 rounded-md text-[13px] font-medium")}
            >
              Get started
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.05] hover:text-white transition-colors md:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-t border-white/[0.05] bg-[hsl(240,4%,5%)]/95 backdrop-blur-md md:hidden">
          <div className="space-y-1 px-4 py-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-white/[0.04] hover:text-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="flex flex-col gap-3 border-t border-white/[0.05] pt-4 mt-2">
              <a
                href="/dashboard"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-full justify-center h-10")}
              >
                Log in
              </a>
              <a
                href="/dashboard"
                className={cn(buttonVariants({ variant: "default", size: "sm" }), "w-full bg-foreground text-black hover:bg-foreground/90 h-10 font-medium")}
              >
                Get started
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
