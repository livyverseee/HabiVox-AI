"use client";

import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useState, useEffect } from "react";
import { Sparkles, Zap, Edit2, X, Check, Book, Wand2, User } from "lucide-react";

type Goal = { name: string; goal_title: string; goal_days: number; current_day: number; last_claim_date: string };

export function GoalBankSection({
  goal,
  claimedToday,
  onClaim,
  onUpdateGoal,
  language
}: {
  goal: Goal;
  claimedToday: boolean;
  onClaim: () => Promise<void>;
  onUpdateGoal: (name: string, goal_title: string, days: number) => void;
  language: string;
}) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [isEditing, setIsEditing] = useState(!goal.goal_title);
  const [editName, setEditName] = useState(goal.name || "Adventurer");
  const [editGoalTitle, setEditGoalTitle] = useState(goal.goal_title);
  const [editDays, setEditDays] = useState(goal.goal_days || 21);

  const progress = goal.goal_days ? Math.min((goal.current_day / goal.goal_days) * 100, 100) : 0;
  const canClaim = !claimedToday && progress < 100;

  // Mouse position for parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 50, stiffness: 80 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  
  const textX = useTransform(smoothX, [-0.5, 0.5], [-15, 15]);
  const textY = useTransform(smoothY, [-0.5, 0.5], [-15, 15]);
  
  const coreX = useTransform(smoothX, [-0.5, 0.5], [20, -20]);
  const coreY = useTransform(smoothY, [-0.5, 0.5], [20, -20]);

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
    welcome: { en: "Welcome Back", ta: "நல்வரவு", hi: "नमस्ते" },
    hero: { en: "Adventurer", ta: "வீரன்", hi: "नायक" },
    desc: { 
      en: "Your journey continues. Build new habits and conquer your daily goals.",
      ta: "உங்கள் பயணம் தொடர்கிறது. புதிய பழக்கங்களை உருவாக்கி, உங்கள் இலக்குகளை அடையுங்கள்.",
      hi: "आपकी यात्रा जारी है। नई आदतें बनाएं और अपने लक्ष्यों को प्राप्त करें।"
    },
    questCompleted: { en: "Goal Met", ta: "பணி முடிந்தது", hi: "मिशन पूरा हुआ" },
    energyClaimed: { en: "Energy Claimed", ta: "ஆற்றல் பெறப்பட்டது", hi: "ऊर्जा प्राप्त की" },
    extractEnergy: { en: "Extract Energy", ta: "ஆற்றலைப் பிரித்தெடுக்கவும்", hi: "ऊर्जा निकालें" },
    corePower: { en: "Core Power", ta: "மைய சக்தி", hi: "कोर पावर" },
    grimoireTitle: { en: "Scribe Your Quest", ta: "உங்கள் பணியை எழுதுங்கள்", hi: "अपना मिशन लिखें" },
    yourName: { en: "What is your name?", ta: "உங்கள் பெயர் என்ன?", hi: "आपका नाम क्या है?" },
    goalName: { en: "Declare your Quest", ta: "உங்கள் இலக்கை அறிவிக்கவும்", hi: "अपना लक्ष्य घोषित करें" },
    goalDays: { en: "Days of Trance", ta: "கால அளவு (நாட்கள்)", hi: "अवधि (दिन)" },
    save: { en: "Seal the Pact", ta: "இலக்கை உறுதிப்படுத்து", hi: "लक्ष्य की पुष्टि करें" }
  };

  const getT = (key: string) => t[key]?.[language] || t[key]?.en || key;

  const handleClaim = async () => {
    if (!canClaim) return;
    setIsAnimating(true);
    setTimeout(() => {
      onClaim();
      setIsAnimating(false);
    }, 1500);
  };

  const handleUpdate = () => {
    onUpdateGoal(editName, editGoalTitle, editDays);
    setIsEditing(false);
  };

  return (
    <motion.div 
      layout
      style={{ rotateX, rotateY }}
      className="w-full bg-[#150a21]/40 backdrop-blur-xl rounded-[48px] border border-white/5 p-6 lg:p-10 relative overflow-hidden shadow-2xl perspective-1000 will-change-transform"
    >
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-screen pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#150a21] via-transparent to-transparent opacity-90 pointer-events-none" />

      <AnimatePresence mode="wait">
        {!isEditing ? (
          <motion.div 
            key="view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col md:flex-row items-center justify-between relative z-20 w-full"
          >
            {/* Left side: Greeting */}
            <motion.div style={{ x: textX, y: textY }} className="flex flex-col items-start max-w-md w-full">
              <div className="flex items-center gap-4 mb-2">
                 <motion.h1 
                  className="text-5xl font-extrabold text-white leading-tight tracking-tight"
                >
                  {getT("welcome")}{" "}
                  <span className="block text-[#ff3366] mt-1">{goal.name || getT("hero")}</span>
                </motion.h1>
                <button 
                  onClick={() => setIsEditing(true)}
                  className="p-2 rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all mt-6"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
              
              {goal.goal_title && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#ff3366]/10 border border-[#ff3366]/30 text-[#ff3366] font-bold text-sm mb-4"
                >
                  <Book className="w-4 h-4" />
                  {goal.goal_title}
                </motion.div>
              )}

              <p className="text-white/60 text-base font-medium leading-relaxed">
                {getT("desc")}
              </p>
              
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(255,51,102,0.3)" }}
                whileTap={{ scale: 0.95 }}
                onClick={handleClaim}
                disabled={!canClaim && !isAnimating}
                className="mt-8 flex items-center gap-4 px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold backdrop-blur-md transition-all group disabled:opacity-50 shadow-[0_0_20px_rgba(255,255,255,0.05)]"
              >
                {progress >= 100 ? getT("questCompleted") : claimedToday ? getT("energyClaimed") : getT("extractEnergy")}
                {!claimedToday && progress < 100 && (
                  <div className="bg-white text-[#150a21] rounded-full p-1.5 group-hover:bg-[#ff3366] group-hover:text-white transition-colors shadow-[0_0_10px_rgba(255,51,102,0.5)]">
                    <Zap className="w-5 h-5" />
                  </div>
                )}
              </motion.button>
            </motion.div>

            {/* Right side: Core */}
            <motion.div style={{ x: coreX, y: coreY }} className="w-[350px] h-[350px] flex items-center justify-center mt-10 md:mt-0 relative">
              <div className="absolute inset-0 bg-[#ff3366] rounded-full filter blur-[50px] opacity-20 will-change-transform" />
              <div className="absolute inset-10 bg-[#00d2ff] rounded-full filter blur-[40px] opacity-20 will-change-transform" />

              <AnimatePresence>
                {isAnimating && (
                  <motion.div
                    initial={{ scale: 2, opacity: 0 }}
                    animate={{ scale: [2, 1, 0.5], opacity: [0, 1, 0] }}
                    transition={{ duration: 1 }}
                    className="absolute inset-0 rounded-full border-4 border-[#ff3366] shadow-[0_0_50px_rgba(255,51,102,1)]"
                  />
                )}
              </AnimatePresence>

              <motion.div
                animate={isAnimating ? { scale: [1, 1.2, 0.9, 1.1, 1] } : { y: [-10, 10, -10] }}
                transition={isAnimating ? { duration: 0.8 } : { duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="relative w-64 h-64 rounded-full flex items-center justify-center overflow-hidden"
              >
                <div className="absolute inset-12 rounded-full bg-gradient-to-br from-white/10 to-transparent backdrop-blur-md border border-white/20 shadow-[inset_0_0_30px_rgba(255,51,102,0.2)] flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-[#150a21] -z-10" />
                  <motion.div 
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#ff3366] to-[#00d2ff] opacity-80"
                    initial={{ height: `${progress}%` }}
                    animate={{ height: `${progress}%` }}
                    transition={{ duration: 1.5 }}
                  />
                  <div className="relative z-10 flex flex-col items-center">
                    <span className="text-3xl font-black text-white">{Math.round(progress)}%</span>
                    <span className="text-xs font-bold text-white/80 uppercase tracking-widest mt-1">{getT("corePower")}</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div 
            key="edit"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-20 w-full"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#ff3366] to-[#aa00ff] flex items-center justify-center shadow-lg">
                  <Wand2 className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-3xl font-black text-white tracking-tight">{getT("grimoireTitle")}</h2>
              </div>
              <button 
                onClick={() => setIsEditing(false)}
                className="p-2 rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="space-y-6">
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-[#ff3366]/80 uppercase tracking-widest mb-2">
                    <User className="w-3 h-3" /> {getT("yourName")}
                  </label>
                  <input 
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-5 py-3 text-white font-bold focus:outline-none focus:border-[#ff3366]/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                    placeholder="e.g. Albus"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-[#aa00ff]/80 uppercase tracking-widest mb-2">
                    <Book className="w-3 h-3" /> {getT("goalName")}
                  </label>
                  <input 
                    value={editGoalTitle}
                    onChange={(e) => setEditGoalTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-5 py-3 text-white font-bold focus:outline-none focus:border-[#aa00ff]/50 focus:bg-white/10 transition-all placeholder:text-white/20"
                    placeholder="e.g. Master React Magic"
                  />
                </div>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                <label className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">{getT("goalDays")}</label>
                <div className="flex items-center gap-6">
                  <button onClick={() => setEditDays(Math.max(1, editDays - 1))} className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-all">-</button>
                  <span className="text-5xl font-black text-white tabular-nums tracking-tighter">{editDays}</span>
                  <button onClick={() => setEditDays(editDays + 1)} className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-all">+</button>
                </div>
                <p className="mt-3 text-white/20 text-[10px] font-bold uppercase tracking-widest">Consecutive Sunrises</p>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01, boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}
              whileTap={{ scale: 0.99 }}
              onClick={handleUpdate}
              className="w-full py-5 rounded-2xl bg-gradient-to-r from-[#ff3366]/80 to-[#aa00ff]/80 hover:from-[#ff3366] hover:to-[#aa00ff] text-white font-black text-xl shadow-xl flex items-center justify-center gap-4 border border-white/20 transition-all"
            >
              <Sparkles className="w-6 h-6" />
              {getT("save")}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
