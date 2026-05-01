"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export function AnimatedBackground() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 50, stiffness: 60 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Background parallax — very subtle for depth
  const bgX = useTransform(smoothX, [-0.5, 0.5], [-20, 20]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [-20, 20]);

  // Orb shifts — opposite directions for depth illusion
  const orb1X = useTransform(smoothX, [-0.5, 0.5], [30, -30]);
  const orb1Y = useTransform(smoothY, [-0.5, 0.5], [20, -20]);
  const orb2X = useTransform(smoothX, [-0.5, 0.5], [-25, 25]);
  const orb2Y = useTransform(smoothY, [-0.5, 0.5], [-15, 15]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth - 0.5);
      mouseY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#0a0510]">
      {/* Deep Background Layer — moves with cursor */}
      <motion.div
        style={{ x: bgX, y: bgY, scale: 1.1 }}
        className="absolute inset-0 w-full h-full will-change-transform"
      >
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542281286-9e0a16bb7366?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-screen" />
        <div className="absolute bottom-0 right-0 w-[40vw] h-[60vh] bg-[url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2564&auto=format&fit=crop')] bg-contain bg-no-repeat bg-bottom opacity-15 mix-blend-screen grayscale filter drop-shadow-[0_0_30px_rgba(170,0,255,0.3)]" />
      </motion.div>

      {/* Atmospheric Fog/Glows */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0d0415]/95 via-[#1a0b2e]/40 to-[#0d0415]/95" />
      
      {/* Cursor-reactive Ambient Orbs */}
      <motion.div
        style={{ x: orb1X, y: orb1Y }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.08, 0.15, 0.08] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-[#ff007f] rounded-full filter blur-[100px] mix-blend-screen will-change-transform"
      />
      <motion.div
        style={{ x: orb2X, y: orb2Y }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.08, 0.12, 0.08] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-[-5%] right-[-5%] w-[50vw] h-[50vw] bg-[#4338ca] rounded-full filter blur-[80px] mix-blend-screen will-change-transform"
      />
      
      {/* Stardust Texture */}
      <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] mix-blend-overlay" />
    </div>
  );
}
