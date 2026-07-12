"use client";

import { motion } from "framer-motion";
import { UserRound, CircleCheck, Wrench, ClipboardCheck } from "lucide-react";
import { AssetCard } from "./AssetCard";
import { OperationalNode } from "./OperationalNode";
import { AnimatedConnection } from "./AnimatedConnection";
import { LifecycleIndicator } from "./LifecycleIndicator";

export function AssetNetwork() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      className="relative flex h-[460px] w-full items-center justify-center lg:h-[540px] -mt-6 lg:-mt-10"
    >
      {/* Background illumination */}
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        <div className="h-80 w-80 rounded-full bg-gradient-radial from-[#4de3b1]/10 to-transparent blur-3xl" />
      </div>

      {/* SVG Connections (Center is roughly 300, 300 in the 600x600 viewBox) */}
      <AnimatedConnection path="M180,180 L300,300" delay={0.4} />
      <AnimatedConnection path="M420,180 L300,300" delay={0.6} reverse />
      <AnimatedConnection path="M180,420 L300,300" delay={0.8} />
      <AnimatedConnection path="M420,420 L300,300" delay={1.0} reverse />

      {/* Center Asset Card */}
      <div className="absolute z-10">
        <AssetCard />
      </div>

      {/* Top Left Node */}
      <OperationalNode
        icon={UserRound}
        label="Employee"
        title="Priya Shah"
        subtitle="IT Department"
        className="top-12 left-4 md:top-20 md:left-12 lg:top-16 lg:left-8"
        delay={0.5}
      />

      {/* Top Right Node */}
      <OperationalNode
        icon={CircleCheck}
        label="Status"
        title="Allocated"
        subtitle="Expected Return 24 Jul"
        className="top-12 right-4 md:top-20 md:right-12 lg:top-16 lg:right-8"
        delay={0.7}
      />

      {/* Bottom Left Node */}
      <OperationalNode
        icon={Wrench}
        label="Maintenance"
        title="Healthy"
        subtitle="Last Service 12 Jun"
        className="bottom-20 left-4 md:bottom-24 md:left-12 lg:bottom-20 lg:left-8"
        delay={0.9}
      />

      {/* Bottom Right Node */}
      <OperationalNode
        icon={ClipboardCheck}
        label="Audit"
        title="Verified"
        subtitle="Cycle Q3-2026"
        className="bottom-20 right-4 md:bottom-24 md:right-12 lg:bottom-20 lg:right-8"
        delay={1.1}
      />

      {/* Lifecycle Indicator */}
      <div className="absolute -bottom-4 z-20 flex w-full justify-center lg:-bottom-2">
        <LifecycleIndicator />
      </div>

      {/* Technical Labels */}
      <div className="absolute top-1/2 left-2 -translate-y-1/2 -rotate-90 font-[family-name:var(--font-jakarta)] text-[9px] font-bold uppercase tracking-[0.3em] text-white/20">
        Asset Identity
      </div>
      <div className="absolute top-1/2 right-2 translate-y-1/2 rotate-90 font-[family-name:var(--font-jakarta)] text-[9px] font-bold uppercase tracking-[0.3em] text-white/20">
        Allocation State
      </div>
    </motion.div>
  );
}
