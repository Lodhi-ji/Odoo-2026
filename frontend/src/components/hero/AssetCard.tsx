"use client";

import { Laptop } from "lucide-react";
import { motion } from "framer-motion";

export function AssetCard() {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      className="relative z-10 flex w-64 flex-col gap-3 overflow-hidden rounded-2xl border border-[#7df5cf]/20 bg-[#0a1916]/75 p-5 backdrop-blur-[18px]"
    >
      {/* Glow effects */}
      <div className="absolute -left-10 -top-10 h-24 w-24 rounded-full bg-[#4de3b1]/10 blur-2xl" />
      <div className="absolute -bottom-10 -right-10 h-24 w-24 rounded-full bg-[#7df5cf]/5 blur-2xl" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 border border-white/10">
            <Laptop className="h-4 w-4 text-[#4de3b1]" />
          </div>
          <div className="flex flex-col">
            <span className="font-[family-name:var(--font-jakarta)] text-[10px] font-bold text-white/50 uppercase tracking-wider">
              AF-0114
            </span>
            <span className="font-[family-name:var(--font-inter)] text-xs font-semibold text-white">
              MacBook Pro 14&quot;
            </span>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Details */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="font-[family-name:var(--font-inter)] text-[11px] text-white/50">Category</span>
          <span className="font-[family-name:var(--font-inter)] text-[11px] font-medium text-white/90">Electronics</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-[family-name:var(--font-inter)] text-[11px] text-white/50">Status</span>
          <span className="rounded-full bg-[#4de3b1]/10 px-1.5 py-0.5 font-[family-name:var(--font-jakarta)] text-[9px] font-bold text-[#4de3b1] uppercase tracking-wider">
            ALLOCATED
          </span>
        </div>
      </div>

      {/* Assignment */}
      <div className="mt-1 flex flex-col rounded-xl bg-black/20 p-2.5 border border-white/5">
        <span className="font-[family-name:var(--font-inter)] text-[9px] text-white/40 uppercase tracking-wider mb-1">
          Assigned to
        </span>
        <span className="font-[family-name:var(--font-inter)] text-xs font-medium text-white">Priya Shah</span>
        <span className="font-[family-name:var(--font-inter)] text-[10px] text-white/60">IT Department</span>
        
        <div className="mt-2 flex items-center justify-between border-t border-white/5 pt-1.5">
          <span className="font-[family-name:var(--font-inter)] text-[9px] text-white/40 uppercase tracking-wider">
            Expected Return
          </span>
          <span className="font-[family-name:var(--font-inter)] text-[10px] font-medium text-[#7df5cf]">
            24 JUL 2026
          </span>
        </div>
      </div>
    </motion.div>
  );
}
