"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function HeroNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[#050908]/80 backdrop-blur-md border-b border-[#7df5cf]/10 py-3"
          : "bg-transparent py-6"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-8">
        <div className="flex items-center gap-2">
          {/* Abstract Icon */}
          <div className="relative flex h-8 w-8 items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-[#4de3b1]/30" />
            <div className="absolute h-4 w-4 rounded-full bg-[#4de3b1]/20" />
            <div className="h-2 w-2 rounded-full bg-[#4de3b1] shadow-[0_0_10px_#4de3b1]" />
            <svg
              className="absolute inset-0 h-full w-full text-[#4de3b1]/40"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M16 8L24 16L16 24L8 16L16 8Z" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>
          <span className="font-[family-name:var(--font-jakarta)] text-lg font-semibold tracking-wide text-white">
            AssetFlow
          </span>
        </div>

        {/* Right Side */}
        <div className="hidden items-center gap-6 md:flex">
          <Link
            href="/login"
            className="font-[family-name:var(--font-jakarta)] text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            Log In
          </Link>
          <Link
            href="/signup"
            className="group flex items-center gap-2 rounded-full bg-[#4de3b1] px-5 py-2 font-[family-name:var(--font-jakarta)] text-sm font-semibold text-[#050908] transition-all hover:bg-[#7df5cf]"
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="p-2 text-white/80 md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-b border-[#7df5cf]/10 bg-[#050908]/95 backdrop-blur-xl md:hidden overflow-hidden"
          >
            <div className="flex flex-col space-y-4 px-6 py-6">
              <Link
                href="/login"
                className="font-[family-name:var(--font-jakarta)] text-base font-medium text-white/80"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="inline-flex w-max items-center gap-2 rounded-full bg-[#4de3b1] px-5 py-2 font-[family-name:var(--font-jakarta)] text-sm font-semibold text-[#050908]"
              >
                Sign Up
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
