"use client";

import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Play, Pause, RotateCcw, X, Clock, Target } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { AnimatedBackground } from "./AnimatedBackground";

export function FocusModeOverlay({
  isOpen,
  onExit,
  language,
  tasks
}: {
  isOpen: boolean;
  onExit: () => void;
  language: string;
  tasks: { id: string, title: string }[];
}) {
  const [phase, setPhase] = useState<"setup" | "active">("setup");
  const [seconds, setSeconds] = useState(25 * 60);
  const [customMinutes, setCustomMinutes] = useState("");
  const [running, setRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const initialSecondsRef = useRef(25 * 60);

  // Mouse position for parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 50, stiffness: 80 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  
  const moveX = useTransform(smoothX, [-0.5, 0.5], [20, -20]);
  const moveY = useTransform(smoothY, [-0.5, 0.5], [20, -20]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      mouseX.set(e.clientX / innerWidth - 0.5);
      mouseY.set(e.clientY / innerHeight - 0.5);
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  const t: Record<string, any> = {
    setupTitle: { en: "Summon Focus", ta: "கவன அமைப்பு", hi: "फोकस सेटअप" },
    selectDuration: { en: "Duration of Trance", ta: "கால அளவை தேர்ந்தெடுக்கவும்", hi: "अवधि चुनें" },
    custom: { en: "Custom", ta: "தனிப்பயன்", hi: "कस्टम" },
    startFocus: { en: "Enter Deep Focus", ta: "ஆழ்ந்த கவனத்தை தொடங்கு", hi: "डीप फोकस शुरू करें" },
    selectTask: { en: "Bind to Quest (Optional)", ta: "பணியை தேர்ந்தெடுக்கவும் (விருப்பம்)", hi: "कार्य चुनें (वैकल्पिक)" },
    noTask: { en: "Free Focus", ta: "குறிப்பிட்ட பணி இல்லை", hi: "कोई विशिष्ट कार्य नहीं" },
    pause: { en: "Pause", ta: "நிறுத்து", hi: "विराम" },
    resume: { en: "Resume", ta: "தொடர்", hi: "जारी रखें" },
    deepFocus: { en: "Deep Focus", ta: "ஆழ்ந்த கவனம்", hi: "डीप फोकस" },
    mode: { en: "Mode", ta: "முறை", hi: "मोड" }
  };

  const getT = (key: string) => t[key]?.[language] || t[key]?.en || key;

  useEffect(() => {
    if (!isOpen) {
      setPhase("setup");
      setRunning(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!running || phase !== "active") return;
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running, phase]);

  if (!isOpen) return null;

  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  const startFocus = () => {
    initialSecondsRef.current = seconds;
    setPhase("active");
    setRunning(true);
  };

  const handleRestart = () => {
    setSeconds(initialSecondsRef.current);
    setRunning(true);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0a0510]"
      >
        <AnimatedBackground />

        {/* Breathing Dark Gradient Background for Active Mode */}
        {phase === "active" && (
          <motion.div
            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(170,0,255,0.2)_0%,_rgba(13,4,21,1)_100%)] z-0 mix-blend-screen"
          />
        )}

        <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-2xl px-6 perspective-1000">
          <motion.button
            whileHover={{ scale: 1.1, boxShadow: "0 0 20px rgba(255,0,127,0.5)" }}
            whileTap={{ scale: 0.9 }}
            onClick={onExit}
            className={`absolute top-[-50px] right-6 p-4 rounded-full border bg-[#1a0b2e] border-[#ff007f]/50 text-[#ffb3d9] transition-all`}
          >
            <X className="w-6 h-6" />
          </motion.button>

          {phase === "setup" ? (
            <motion.div 
              key="setup"
              style={{ rotateX, rotateY, x: moveX, y: moveY }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full bg-[#1a0b2e]/80 backdrop-blur-lg rounded-[40px] p-12 shadow-[0_0_80px_rgba(170,0,255,0.15)] border border-[#aa00ff]/30 flex flex-col items-center will-change-transform"
            >
              <h2 className="text-4xl font-bold text-white mb-10 tracking-tight">{getT("setupTitle")}</h2>
              
              <div className="w-full mb-10">
                <label className="text-sm font-bold text-[#ffb3d9] uppercase tracking-wider mb-5 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#ff007f]" /> {getT("selectDuration")}
                </label>
                <div className="grid grid-cols-3 gap-5">
                  {[25, 45].map(m => (
                    <button
                      key={m}
                      onClick={() => {
                        setSeconds(m * 60);
                        setCustomMinutes("");
                      }}
                      className={`py-5 rounded-[20px] text-xl font-bold border-2 transition-all ${
                        seconds === m * 60 && !customMinutes
                          ? "border-[#ff007f] bg-[#ff007f]/20 text-white shadow-[0_0_20px_rgba(255,0,127,0.4)]"
                          : "border-[#aa00ff]/30 text-white/50 hover:border-[#aa00ff]/60 hover:text-white hover:bg-[#aa00ff]/10"
                      }`}
                    >
                      {m} min
                    </button>
                  ))}
                  <div className={`flex items-center px-5 rounded-[20px] border-2 transition-all ${
                    customMinutes ? "border-[#ff007f] bg-[#ff007f]/20 shadow-[0_0_20px_rgba(255,0,127,0.4)]" : "border-[#aa00ff]/30 bg-transparent"
                  }`}>
                    <input 
                      type="number"
                      placeholder={getT("custom")}
                      value={customMinutes}
                      onChange={(e) => {
                        setCustomMinutes(e.target.value);
                        const val = parseInt(e.target.value);
                        if (!isNaN(val) && val > 0) setSeconds(val * 60);
                      }}
                      className="w-full bg-transparent text-xl font-bold text-white focus:outline-none placeholder:font-medium placeholder:text-white/30"
                    />
                    {customMinutes && <span className="text-[#ffb3d9] font-bold ml-1">m</span>}
                  </div>
                </div>
              </div>

              <div className="w-full mb-12">
                <label className="text-sm font-bold text-[#ffb3d9] uppercase tracking-wider mb-5 flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#00d2ff]" /> {getT("selectTask")}
                </label>
                <div className="relative">
                  <select
                    value={selectedTaskId}
                    onChange={(e) => setSelectedTaskId(e.target.value)}
                    className="w-full p-5 rounded-[20px] bg-[#0d0415] border border-[#aa00ff]/50 text-white text-lg font-bold focus:outline-none focus:ring-2 focus:ring-[#ff007f] focus:border-[#ff007f] appearance-none shadow-[0_0_30px_rgba(170,0,255,0.2)]"
                  >
                    <option value="">{getT("noTask")}</option>
                    {tasks.map(t => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-[#ffb3d9]">
                    ▼
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02, boxShadow: "0 0 50px rgba(255,0,127,0.6)" }}
                whileTap={{ scale: 0.98 }}
                onClick={startFocus}
                className="w-full py-6 rounded-[24px] bg-gradient-to-r from-[#ff007f] to-[#aa00ff] text-white text-2xl font-bold shadow-[0_0_30px_rgba(255,0,127,0.4)]"
              >
                {getT("startFocus")}
              </motion.button>
            </motion.div>
          ) : (
            <motion.div 
              key="active"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center w-full"
            >
              {selectedTask && (
                <motion.div 
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  style={{ x: moveX, y: moveY }}
                  className="mb-16 px-8 py-3 rounded-full bg-[#1a0b2e] border border-[#00d2ff]/50 text-[#00d2ff] font-bold text-lg flex items-center gap-3 shadow-[0_0_30px_rgba(0,210,255,0.3)]"
                >
                  <Target className="w-5 h-5" />
                  {selectedTask.title}
                </motion.div>
              )}

              <motion.div 
                style={{ x: moveX, y: moveY, rotateX, rotateY }}
                className="text-[12rem] sm:text-[14rem] font-bold text-white tracking-tighter leading-none mb-20 drop-shadow-[0_0_40px_rgba(170,0,255,0.6)] tabular-nums will-change-transform"
              >
                {mins}:{secs}
              </motion.div>

              <motion.div style={{ x: moveX, y: moveY }} className="flex items-center gap-8">
                <motion.button
                  whileHover={{ scale: 1.1, boxShadow: "0 0 30px rgba(170,0,255,0.5)" }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleRestart} 
                  className="p-6 rounded-[24px] bg-[#1a0b2e] border border-[#aa00ff]/40 text-[#e0aaff] hover:bg-[#aa00ff]/20 transition-all shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                >
                  <RotateCcw className="w-8 h-8" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: "0 0 60px rgba(255,0,127,0.7)" }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setRunning(!running)}
                  className="px-14 py-6 rounded-[32px] bg-gradient-to-r from-[#ff007f] to-[#aa00ff] text-white transition-all shadow-[0_0_40px_rgba(255,0,127,0.4)] flex items-center gap-4 text-2xl font-bold"
                >
                  {running ? (
                    <><Pause className="w-8 h-8 fill-current" /> {getT("pause")}</>
                  ) : (
                    <><Play className="w-8 h-8 fill-current ml-2" /> {getT("resume")}</>
                  )}
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
