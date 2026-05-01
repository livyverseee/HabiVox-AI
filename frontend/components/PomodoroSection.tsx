"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";

export function PomodoroSection({
  phase,
  cycle,
  seconds,
  running,
  onStart,
  onPause,
  onRestart,
  onSkip,
  language
}: {
  phase: "focus" | "break";
  cycle: number;
  seconds: number;
  running: boolean;
  onStart: () => void;
  onPause: () => void;
  onRestart: () => void;
  onSkip: () => void;
  language: string;
}) {
  const duration = phase === "focus" ? 25 * 60 : 5 * 60;
  const progress = ((duration - seconds) / duration) * 100;

  const circumference = 2 * Math.PI * 130;
  const dashOffset = circumference - (progress / 100) * circumference;

  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");

  const strokeColor = phase === "focus" ? "url(#gradient-focus-neon)" : "url(#gradient-break-neon)";

  // Mouse position for parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 50, stiffness: 80 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  
  const timerX = useTransform(smoothX, [-0.5, 0.5], [-15, 15]);
  const timerY = useTransform(smoothY, [-0.5, 0.5], [-15, 15]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      mouseX.set(e.clientX / innerWidth - 0.5);
      mouseY.set(e.clientY / innerHeight - 0.5);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  const t = {
    title: { en: "Pomodoro Ritual", ta: "போமோடோரோ சடங்கு", hi: "पोमोडोरो अनुष्ठान" },
    focus: { en: "FOCUS", ta: "கவனம்", hi: "फोकस" },
    break: { en: "BREAK", ta: "இடைவேளை", hi: "ब्रेक" },
    session: { en: "Session", ta: "அமர்வு", hi: "சத்ர" }
  };
  const getT = (key: keyof typeof t) => t[key][language as keyof typeof t[typeof key]] || t[key].en;

  return (
    <motion.div 
      style={{ rotateX, rotateY }}
      className="bg-[#150a21]/60 backdrop-blur-2xl border border-white/10 rounded-[48px] p-6 lg:p-10 text-center shadow-[0_40px_100px_rgba(0,0,0,0.5)] relative overflow-hidden flex flex-col justify-between h-full min-h-[550px] perspective-1000 group will-change-transform"
    >
      {/* Magical Background Image */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-screen pointer-events-none group-hover:scale-105 transition-transform duration-[2s]" />
      {/* Decorative Aura */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00d2ff] to-transparent opacity-30" />

      <div>
        <h2 className="text-3xl font-black mb-3 text-white tracking-tight">{getT("title")}</h2>
        <div className="flex justify-center mb-6">
          <span className="text-[#00d2ff] font-bold tracking-widest uppercase text-xs bg-[#00d2ff]/10 border border-[#00d2ff]/20 px-4 py-1.5 rounded-full shadow-[0_0_15px_rgba(0,210,255,0.2)]">
            {phase === "focus" ? getT("focus") : getT("break")} • {getT("session")} {cycle}/4
          </span>
        </div>
      </div>

      <motion.div 
        style={{ x: timerX, y: timerY }}
        className="relative mx-auto flex items-center justify-center w-full max-w-[280px] aspect-square my-6"
      >
        {/* Crystal Ball Glow */}
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className={`absolute inset-0 rounded-full filter blur-[25px] ${phase === "focus" ? "bg-[#ff007f]" : "bg-[#00d2ff]"} will-change-transform`}
        />

        <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full -rotate-90">
          <defs>
            <linearGradient id="gradient-focus-neon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff007f" />
              <stop offset="100%" stopColor="#aa00ff" />
            </linearGradient>
            <linearGradient id="gradient-break-neon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00d2ff" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="5" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Mechanical Tick Marks */}
          {[...Array(12)].map((_, i) => (
            <line
              key={i}
              x1="160" y1="30" x2="160" y2="40"
              transform={`rotate(${i * 30} 160 160)`}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="2"
            />
          ))}

          <circle
            cx="160" cy="160" r="135"
            stroke="rgba(255,255,255,0.03)"
            strokeWidth="10"
            fill="transparent"
          />
          <motion.circle
            cx="160" cy="160" r="135"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 135}
            animate={{ strokeDashoffset: (2 * Math.PI * 135) - (progress / 100) * (2 * Math.PI * 135) }}
            transition={{ duration: 1, ease: "linear" }}
            filter="url(#glow)"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-white">
          <span className="text-7xl font-black tracking-tighter tabular-nums drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">{mins}:{secs}</span>
        </div>
      </motion.div>

      <div className="flex items-center justify-center gap-4">
        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: "rgba(170,0,255,0.15)" }}
          whileTap={{ scale: 0.9 }}
          onClick={onRestart}
          className="p-4 rounded-2xl bg-white/5 border border-white/10 text-white/60 hover:text-white transition-all"
        >
          <RotateCcw className="w-6 h-6" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05, boxShadow: `0 0 40px ${phase === "focus" ? "rgba(255,0,127,0.4)" : "rgba(0,210,255,0.4)"}` }}
          whileTap={{ scale: 0.95 }}
          onClick={running ? onPause : onStart}
          className={`p-6 rounded-[32px] text-white transition-all shadow-xl border-2 ${phase === "focus"
              ? "bg-gradient-to-br from-[#ff007f] to-[#aa00ff] border-white/20"
              : "bg-gradient-to-br from-[#00d2ff] to-[#3b82f6] border-white/20"
            }`}
        >
          {running ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: "rgba(170,0,255,0.15)" }}
          whileTap={{ scale: 0.9 }}
          onClick={onSkip}
          className="p-4 rounded-2xl bg-white/5 border border-white/10 text-white/60 hover:text-white transition-all"
        >
          <SkipForward className="w-6 h-6" />
        </motion.button>
      </div>
    </motion.div>
  );
}
