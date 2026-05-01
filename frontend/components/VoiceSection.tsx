"use client";

import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { Mic, Loader2, Sparkles, CheckCircle } from "lucide-react";

export function VoiceSection({
  listening,
  processing,
  transcript,
  actionResult,
  onListen,
  language
}: {
  listening: boolean;
  processing?: boolean;
  transcript: string;
  actionResult?: string;
  onListen: () => void;
  language: string;
}) {
  // Mouse position for parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 50, stiffness: 80 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  
  const bgX = useTransform(smoothX, [-0.5, 0.5], [-30, 30]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [-30, 30]);
  
  const cardX = useTransform(smoothX, [-0.5, 0.5], [15, -15]);
  const cardY = useTransform(smoothY, [-0.5, 0.5], [15, -15]);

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
    tapToSpeak: { en: "Voice Assistant", ta: "பேச தட்டவும்", hi: "बोलने के लिए टैप करें" },
    listening: { en: "Listening...", ta: "கேட்கிறது...", hi: "सुन रहा है..." },
    processing: { en: "Thinking...", ta: "செயலாக்குகிறது...", hi: "प्रोसेस हो रहा है..." },
    addTask: { en: "Add Task", ta: "பணியைச் சேர்", hi: "कार्य जोड़ें" },
    startFocus: { en: "Start Focus", ta: "கவனத்தைத் தொடங்கு", hi: "फोकस शुरू करें" },
    setReminder: { en: "Set Reminder", ta: "நினைவூட்டலை அமை", hi: "रिमाइंडर सेट करें" },
    idle: { en: "Tap to command the cosmos", ta: "பேச தட்டவும்", hi: "बात करने के लिए टैप करें" },
  };

  const getT = (key: keyof typeof t) => t[key][language as keyof typeof t[typeof key]] || t[key].en;

  return (
    <div className="w-full h-full flex items-center justify-center relative perspective-1000">
      {/* Decorative Image Card Background */}
      <motion.div 
        style={{ x: bgX, y: bgY }}
        className="absolute left-12 top-1/2 -translate-y-1/2 w-[280px] h-[380px] rounded-[48px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 opacity-70 hidden lg:block"
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542281286-9e0a16bb7366?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-[#150a21]/40"></div>
      </motion.div>

    <motion.div 
        style={{ rotateX, rotateY, x: cardX, y: cardY }}
        className="flex flex-col items-center justify-center p-10 z-10 w-full max-w-2xl bg-[#150a21]/60 backdrop-blur-2xl rounded-[48px] border border-white/5 shadow-2xl relative will-change-transform"
      >
        <h2 className="text-3xl font-extrabold text-white mb-12 tracking-tight text-center">
          <span className="block text-[#aa00ff] mb-1">Magical</span>
          {getT("tapToSpeak")}
        </h2>

        <div className="relative mb-16 flex justify-center items-center w-64 h-64">
          {/* Sound wave animation */}
          {listening && (
            <>
              <motion.div
                className="absolute inset-0 rounded-[48px] border-2 border-[#ff3366] shadow-[0_0_30px_rgba(255,51,102,0.8)]"
                animate={{ scale: [1, 1.8], opacity: [1, 0], borderRadius: ["48px", "100px"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut", delay: 0 }}
              />
              <motion.div
                className="absolute inset-0 rounded-[48px] border-2 border-white/50 shadow-[0_0_30px_rgba(255,255,255,0.8)]"
                animate={{ scale: [1, 1.8], opacity: [1, 0], borderRadius: ["48px", "100px"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
              />
            </>
          )}
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onListen}
            disabled={listening || processing}
            className={`relative z-10 w-full h-full rounded-[48px] backdrop-blur-2xl transition-all border border-white/10 flex items-center justify-center overflow-hidden ${
              listening
                ? "bg-[#ff3366]/20 shadow-[0_0_30px_rgba(255,51,102,0.4)]"
                : processing
                ? "bg-white/5"
                : "bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center group"
            }`}
          >
            {/* Dark overlay for idle state bg image */}
            {!listening && !processing && <div className="absolute inset-0 bg-[#150a21]/60 group-hover:bg-[#150a21]/40 transition-colors"></div>}

            {processing ? (
              <Loader2 className="w-20 h-20 text-[#ff3366] animate-spin relative z-10" />
            ) : (
              <Mic className={`w-20 h-20 transition-colors relative z-10 ${listening ? "text-[#ff3366] drop-shadow-[0_0_15px_rgba(255,51,102,0.8)]" : "text-white"}`} />
            )}
          </motion.button>
        </div>
        
        {/* Transcript & Status Output */}
        <div className="h-24 flex flex-col items-center justify-center w-full mb-8">
          <AnimatePresence mode="wait">
            <motion.p
              key={processing ? "processing" : listening ? "listening" : transcript || "idle"}
              initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(10px)" }}
              transition={{ duration: 0.4 }}
              className={`text-2xl font-bold text-center ${transcript ? 'text-white' : 'text-white/40'}`}
            >
              {processing
                ? getT("processing")
                : listening
                ? getT("listening")
                : transcript || getT("idle")}
            </motion.p>
          </AnimatePresence>

          <AnimatePresence>
            {actionResult && !listening && !processing && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                className="mt-4 flex items-center gap-3 px-6 py-3 bg-[#ff3366]/20 text-white rounded-full text-sm font-bold border border-[#ff3366]/50 shadow-[0_0_20px_rgba(255,51,102,0.4)] backdrop-blur-md"
              >
                <CheckCircle className="w-5 h-5 text-[#ff3366]" />
                {actionResult}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Suggestion Chips */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap justify-center gap-3"
        >
          {[
            { icon: Sparkles, label: getT("addTask") },
            { icon: Sparkles, label: getT("startFocus") },
            { icon: Sparkles, label: getT("setReminder") },
          ].map((chip, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 0.15)" }}
              whileTap={{ scale: 0.95 }}
              onClick={onListen}
              className="flex items-center gap-2 px-5 py-2.5 rounded-[16px] bg-white/5 border border-white/10 text-white/80 text-sm font-semibold transition-all hover:text-white"
            >
              <chip.icon className="w-4 h-4 text-[#ff3366]" />
              {chip.label}
            </motion.button>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
