"use client";

import { motion } from "framer-motion";

export function HeroContent() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const },
    },
  };

  return (
    <motion.div
      className="flex flex-col justify-center"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Eyebrow */}
      <motion.div variants={itemVariants} className="mb-4">
        <span className="font-[family-name:var(--font-jakarta)] text-[11px] font-bold uppercase tracking-[0.2em] text-[#4de3b1]">
          Enterprise Asset Intelligence
        </span>
      </motion.div>

      {/* Headline */}
      <motion.h1
        variants={itemVariants}
        className="mb-4 font-[family-name:var(--font-inter)] text-4xl font-extrabold uppercase leading-[1.05] tracking-tight text-white md:text-6xl lg:text-[70px]"
      >
        Every Asset.<br />
        Accounted For<span className="text-[#4de3b1]">.</span>
      </motion.h1>

      {/* Description */}
      <motion.p
        variants={itemVariants}
        className="mb-8 max-w-[560px] font-[family-name:var(--font-inter)] text-base leading-relaxed text-white/65"
      >
        Track ownership, prevent allocation conflicts, book shared resources,
        manage maintenance, and audit every asset from one operational workspace.
      </motion.p>

      {/* Trust Statement */}
      <motion.div variants={itemVariants} className="flex flex-col gap-3">
        <p className="font-[family-name:var(--font-inter)] text-sm text-white/50">
          Built for complete operational visibility.
        </p>
        <div className="flex items-center gap-3 font-[family-name:var(--font-jakarta)] text-xs font-medium text-white/40 uppercase tracking-wider">
          <span>Assets</span>
          <span className="h-1 w-1 rounded-full bg-[#4de3b1]" />
          <span>Resources</span>
          <span className="h-1 w-1 rounded-full bg-[#4de3b1]" />
          <span>Operations</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
