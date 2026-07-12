"use client";

import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationCardProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  className?: string;
  delay?: number;
  iconColor?: string;
}

export function NotificationCard({
  icon: Icon,
  title,
  subtitle,
  className,
  delay = 0,
  iconColor = "text-[#4de3b1]",
}: NotificationCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: 1,
        y: [0, -5, 0],
      }}
      transition={{
        opacity: { duration: 0.8, delay },
        y: {
          duration: 4,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut",
          delay,
        },
      }}
      className={cn(
        "absolute z-30 flex items-center gap-3 rounded-full border border-white/10 bg-[#07110f]/80 py-2.5 px-4 shadow-xl backdrop-blur-md",
        className
      )}
    >
      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/5">
        <Icon className={cn("h-3.5 w-3.5", iconColor)} />
      </div>
      <div className="flex flex-col">
        <span className="font-[family-name:var(--font-inter)] text-xs font-semibold text-white">
          {title}
        </span>
        <span className="font-[family-name:var(--font-inter)] text-[10px] text-white/50">
          {subtitle}
        </span>
      </div>
    </motion.div>
  );
}
