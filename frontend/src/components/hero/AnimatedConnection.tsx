"use client";

import { motion } from "framer-motion";

interface AnimatedConnectionProps {
  path: string;
  delay?: number;
  reverse?: boolean;
}

export function AnimatedConnection({ path, delay = 0, reverse = false }: AnimatedConnectionProps) {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none">
      <svg
        className="h-full w-full overflow-visible"
        viewBox="0 0 600 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Base thin line */}
        <path d={path} stroke="rgba(255,255,255,0.05)" strokeWidth="1" strokeDasharray="4 4" />
        
        {/* Animated line drawing in */}
        <motion.path
          d={path}
          stroke="rgba(125,245,207,0.3)"
          strokeWidth="1"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut", delay }}
        />

        {/* Traveling particle */}
        <motion.path
          d={path}
          stroke="#4de3b1"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathOffset: reverse ? 1 : 0, pathLength: 0, opacity: 0 }}
          animate={{
            pathOffset: reverse ? [1, 0] : [0, 1],
            pathLength: [0, 0.1, 0],
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "linear",
            delay: delay + 1.5,
          }}
        />
      </svg>
    </div>
  );
}
