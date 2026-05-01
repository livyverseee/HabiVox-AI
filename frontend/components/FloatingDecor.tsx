"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Sparkles, Star } from "lucide-react";

export function FloatingDecor() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 45, stiffness: 80 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Layer 1: Distant (slow movement)
  const l1x = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const l1y = useTransform(smoothY, [-0.5, 0.5], [-12, 12]);

  // Layer 2: Midground (medium movement)
  const l2x = useTransform(smoothX, [-0.5, 0.5], [-30, 30]);
  const l2y = useTransform(smoothY, [-0.5, 0.5], [-30, 30]);

  // Layer 3: Foreground (fast movement)
  const l3x = useTransform(smoothX, [-0.5, 0.5], [-50, 50]);
  const l3y = useTransform(smoothY, [-0.5, 0.5], [-50, 50]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth - 0.5);
      mouseY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[1]">
      {/* Layer 1: Distant Sparkles — slow drift */}
      <motion.div style={{ x: l1x, y: l1y }} className="absolute top-[10%] left-[15%] opacity-20 will-change-transform">
        <Sparkles className="w-12 h-12 text-[#ff007f] filter blur-[2px]" />
      </motion.div>
      <motion.div style={{ x: l1x, y: l1y }} className="absolute top-[60%] right-[20%] opacity-20 will-change-transform">
        <Star className="w-8 h-8 text-[#aa00ff] filter blur-[2px]" />
      </motion.div>
      <motion.div style={{ x: l1x, y: l1y }} className="absolute top-[85%] left-[60%] opacity-15 will-change-transform">
        <Sparkles className="w-6 h-6 text-[#00d2ff] filter blur-[1px]" />
      </motion.div>

      {/* Layer 2: Midground Glows — medium drift */}
      <motion.div style={{ x: l2x, y: l2y }} className="absolute top-[30%] right-[10%] opacity-30 will-change-transform">
        <div className="w-32 h-32 bg-[#00d2ff] rounded-full filter blur-[50px]" />
      </motion.div>
      <motion.div style={{ x: l2x, y: l2y }} className="absolute bottom-[20%] left-[5%] opacity-30 will-change-transform">
        <div className="w-48 h-48 bg-[#ff3366] rounded-full filter blur-[60px]" />
      </motion.div>
      <motion.div style={{ x: l2x, y: l2y }} className="absolute top-[5%] right-[40%] opacity-20 will-change-transform">
        <div className="w-24 h-24 bg-[#aa00ff] rounded-full filter blur-[40px]" />
      </motion.div>

      {/* Layer 3: Foreground Tiny Orbs — fast drift */}
      <motion.div style={{ x: l3x, y: l3y }} className="absolute top-[20%] left-[50%] will-change-transform">
        <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_8px_white] opacity-60" />
      </motion.div>
      <motion.div style={{ x: l3x, y: l3y }} className="absolute top-[80%] left-[30%] will-change-transform">
        <div className="w-3 h-3 bg-[#aa00ff] rounded-full shadow-[0_0_12px_#aa00ff] opacity-60" />
      </motion.div>
      <motion.div style={{ x: l3x, y: l3y }} className="absolute top-[45%] right-[25%] will-change-transform">
        <div className="w-2 h-2 bg-[#ff3366] rounded-full shadow-[0_0_10px_#ff3366] opacity-50" />
      </motion.div>
      <motion.div style={{ x: l3x, y: l3y }} className="absolute top-[70%] left-[70%] will-change-transform">
        <div className="w-1.5 h-1.5 bg-[#00d2ff] rounded-full shadow-[0_0_6px_#00d2ff] opacity-50" />
      </motion.div>
    </div>
  );
}
