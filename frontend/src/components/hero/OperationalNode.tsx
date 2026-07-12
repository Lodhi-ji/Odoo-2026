"use client";

import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface OperationalNodeProps {
  icon: LucideIcon;
  label: string;
  title: string;
  subtitle: string;
  className?: string;
  delay?: number;
}

export function OperationalNode({
  icon: Icon,
  label,
  title,
  subtitle,
  className,
  delay = 0,
}: OperationalNodeProps) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay }}
      className={cn(
        "absolute z-20 flex w-40 flex-col items-start gap-2 rounded-xl border border-white/10 bg-[#050908]/90 p-3 shadow-2xl backdrop-blur-md",
        className
      )}
    >
      <div className="flex w-full items-center gap-2 border-b border-white/5 pb-2">
        <Icon className="h-3.5 w-3.5 text-[#7df5cf]" />
        <span className="font-[family-name:var(--font-jakarta)] text-[9px] font-bold uppercase tracking-wider text-white/50">
          {label}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="font-[family-name:var(--font-inter)] text-xs font-semibold text-white">
          {title}
        </span>
        <span className="font-[family-name:var(--font-inter)] text-[10px] text-white/60">
          {subtitle}
        </span>
      </div>
    </motion.div>
  );
}
