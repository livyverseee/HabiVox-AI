"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface Bubble {
  id: number;
  size: number;
  left: number;
  duration: number;
  delay: number;
  xOffset: number;
}

export function BubbleBackground() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);

  useEffect(() => {
    // Generate static bubbles to avoid hydration mismatch
    const generated = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      size: Math.random() * 80 + 20, // 20px to 100px
      left: Math.random() * 100, // 0% to 100%
      duration: Math.random() * 10 + 10, // 10s to 20s
      delay: Math.random() * 5,
      xOffset: (Math.random() - 0.5) * 100, // -50px to 50px drift
    }));
    setBubbles(generated);
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-gradient-to-br from-purple-200 via-pink-200 to-blue-200 pointer-events-none">
      {bubbles.map((bubble) => (
        <motion.div
          key={bubble.id}
          className="absolute bottom-[-100px] rounded-full bg-white/40 blur-sm mix-blend-overlay"
          style={{
            width: bubble.size,
            height: bubble.size,
            left: `${bubble.left}%`,
          }}
          animate={{
            y: ["0vh", "-120vh"],
            x: [0, bubble.xOffset, 0, -bubble.xOffset],
          }}
          transition={{
            y: {
              duration: bubble.duration,
              repeat: Infinity,
              ease: "linear",
              delay: bubble.delay,
            },
            x: {
              duration: bubble.duration * 0.7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: bubble.delay,
            },
          }}
        />
      ))}
    </div>
  );
}
