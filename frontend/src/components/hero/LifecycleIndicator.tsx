"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const STAGES = [
  { id: "available-1", label: "AVAILABLE", active: false },
  { id: "allocated", label: "ALLOCATED", active: true },
  { id: "maintenance", label: "MAINTENANCE", active: false },
  { id: "available-2", label: "AVAILABLE", active: false },
];

export function LifecycleIndicator() {
  return (
    <div className="mt-8 flex w-full max-w-sm items-center justify-between">
      {STAGES.map((stage, index) => (
        <div key={stage.id} className="flex items-center">
          <div className="relative flex flex-col items-center gap-2">
            {/* Node */}
            <div className="relative flex h-3 w-3 items-center justify-center">
              {stage.active ? (
                <>
                  <motion.div
                    className="absolute inset-0 rounded-full bg-[#4de3b1]"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <div className="relative h-2 w-2 rounded-full bg-[#4de3b1] shadow-[0_0_8px_#4de3b1]" />
                </>
              ) : (
                <div className="h-1.5 w-1.5 rounded-full bg-white/20" />
              )}
            </div>
            {/* Label */}
            <span
              className={cn(
                "absolute top-4 whitespace-nowrap font-[family-name:var(--font-jakarta)] text-[9px] font-bold tracking-wider",
                stage.active ? "text-[#4de3b1]" : "text-white/30"
              )}
            >
              {stage.label}
            </span>
          </div>

          {/* Connection Line */}
          {index < STAGES.length - 1 && (
            <div className="mx-2 h-[1px] w-8 bg-white/10 sm:w-12" />
          )}
        </div>
      ))}
    </div>
  );
}
