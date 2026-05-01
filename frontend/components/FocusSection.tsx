"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

export function FocusSection({
  seconds,
  running,
  onStart
}: {
  seconds: number;
  running: boolean;
  onStart: () => void;
}) {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");

  // Mouse position for parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 50, stiffness: 80 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      mouseX.set(e.clientX / innerWidth - 0.5);
      mouseY.set(e.clientY / innerHeight - 0.5);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      style={{ rotateX, rotateY }}
      className="rounded-[40px] p-8 text-center bg-[#150a21]/60 backdrop-blur-3xl text-white border border-white/10 shadow-2xl perspective-1000"
    >
      <h2 className="text-3xl font-extrabold mb-4 tracking-tight">Focus Session</h2>
      <p className="text-8xl font-black mb-8 drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
        {mins}:{secs}
      </p>
      <motion.button 
        whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(59,130,246,0.4)" }}
        whileTap={{ scale: 0.95 }}
        onClick={onStart} 
        className="px-8 py-4 rounded-2xl bg-blue-600 font-bold text-lg shadow-xl"
      >
        {running ? "Running..." : "Start Focus"}
      </motion.button>
    </motion.div>
  );
}
