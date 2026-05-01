"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState, useRef } from "react";

interface BubbleProps {
  id: number;
  size: number;
  color: string;
  initialX: number;
  initialY: number;
  speed: number;
  mouseX: any;
  mouseY: any;
}

function Bubble({ id, size, color, initialX, initialY, speed, mouseX, mouseY }: BubbleProps) {
  // Base position (rising up)
  const [baseY, setBaseY] = useState(initialY);
  const [baseX, setBaseX] = useState(initialX);
  
  // Repellent offsets
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  
  const smoothOffsetX = useSpring(offsetX, { stiffness: 50, damping: 20 });
  const smoothOffsetY = useSpring(offsetY, { stiffness: 50, damping: 20 });

  useEffect(() => {
    let frameId: number;
    
    const update = () => {
      // 1. Move base position up
      setBaseY(prev => {
        let next = prev - speed;
        if (next < -100) {
          // Reset to bottom
          next = window.innerHeight + 100;
          setBaseX(Math.random() * window.innerWidth);
        }
        return next;
      });

      // 2. Calculate repellent force
      const dx = baseX + offsetX.get() - mouseX.get();
      const dy = baseY + offsetY.get() - mouseY.get();
      const distance = Math.sqrt(dx * dx + dy * dy);
      const radius = 250; // Influence radius

      if (distance < radius) {
        const force = (radius - distance) / radius;
        const pushX = (dx / distance) * force * 150;
        const pushY = (dy / distance) * force * 150;
        
        offsetX.set(pushX);
        offsetY.set(pushY);
      } else {
        // Slowly return to center
        offsetX.set(offsetX.get() * 0.95);
        offsetY.set(offsetY.get() * 0.95);
      }

      frameId = requestAnimationFrame(update);
    };

    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [baseX, baseY, mouseX, mouseY, speed, offsetX, offsetY]);

  return (
    <motion.div
      style={{
        left: baseX,
        top: baseY,
        x: smoothOffsetX,
        y: smoothOffsetY,
        width: size,
        height: size,
      }}
      className={`absolute rounded-full pointer-events-none blur-[2px] opacity-40 ${color} mix-blend-screen shadow-[0_0_10px_rgba(255,255,255,0.2)]`}
    />
  );
}

export function InteractiveBubbles() {
  const [bubbles, setBubbles] = useState<any[]>([]);
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove);

    const colors = ["bg-[#ff3366]", "bg-[#00d2ff]", "bg-white", "bg-[#ff3366]/50"];
    const generated = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      size: Math.random() * 15 + 5,
      color: colors[i % colors.length],
      initialX: Math.random() * window.innerWidth,
      initialY: Math.random() * window.innerHeight,
      speed: Math.random() * 0.3 + 0.2,
    }));
    setBubbles(generated);

    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {bubbles.map(b => (
        <Bubble key={b.id} {...b} mouseX={mouseX} mouseY={mouseY} />
      ))}
    </div>
  );
}
