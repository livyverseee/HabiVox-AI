"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRouter } from "next/navigation";
import { InteractiveBubbles } from "@/components/InteractiveBubbles";
import { CursorSparkles } from "@/components/CursorSparkles";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { registerUser, loginUser } from "@/lib/services";
import { LogIn, UserPlus, ArrowRight, Sparkles, ShieldCheck, Flame } from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  // Mouse position for parallax effect
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth mouse movement
  const springConfig = { damping: 25, stiffness: 150 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Parallax transforms
  const cardRotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const cardRotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      mouseX.set(clientX / innerWidth - 0.5);
      mouseY.set(clientY / innerHeight - 0.5);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      loginUser(email, password);
    } else {
      registerUser(name || "Adventurer", email, password);
    }
    router.push("/");
  };

  return (
    <main className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-jakarta">
      <AnimatedBackground />
      <InteractiveBubbles />
      <CursorSparkles />

      <div className="perspective-2000 relative z-10 w-full max-w-lg px-4">
        <motion.div
          style={{ rotateX: cardRotateX, rotateY: cardRotateY }}
          initial={{ opacity: 0, y: 100, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative p-1 bg-gradient-to-br from-[#0d0415]/80 to-[#0a0510]/80 backdrop-blur-3xl border border-white/5 rounded-[48px] shadow-[0_40px_100px_rgba(0,0,0,0.5)] overflow-hidden group"
        >
          {/* Inner Glow Border */}
          <div className="absolute inset-0 rounded-[48px] border-2 border-[#ff3366]/5 pointer-events-none" />
          
          {/* Content Area */}
          <div className="relative p-8 lg:p-12 z-10">
            {/* Header */}
            <div className="text-center mb-10">
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 10 }}
                className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#ff3366] to-[#00d2ff] p-[1px] shadow-[0_0_30px_rgba(255,51,102,0.2)]"
              >
                <div className="w-full h-full rounded-[15px] bg-[#0d0415] flex items-center justify-center">
                  <Flame className="w-10 h-10 text-[#ff3366] filter drop-shadow-[0_0_10px_rgba(255,51,102,0.5)]" />
                </div>
              </motion.div>
              <h1 className="text-5xl font-space-mono font-bold text-white mb-2 tracking-tight flex items-center justify-center gap-3">
                HabiVox <span className="text-[#ff3366]">AI</span>
              </h1>
              <p className="text-white/20 font-medium uppercase tracking-[0.4em] text-[9px]">Unlock Your Inner Hero</p>
            </div>

            {/* Futuristic Toggle */}
            <div className="flex bg-black/40 p-1.5 rounded-[24px] mb-8 relative border border-white/5">
              <motion.div 
                layoutId="activeTab"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="absolute inset-y-1.5 bg-gradient-to-r from-[#ff3366] to-[#aa00ff] rounded-[18px] shadow-[0_0_20px_rgba(255,51,102,0.3)]" 
                style={{ 
                  left: isLogin ? '6px' : 'calc(50% + 0px)',
                  width: 'calc(50% - 6px)'
                }} 
              />
              <button
                onClick={() => setIsLogin(true)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold relative z-10 uppercase transition-all ${isLogin ? 'text-white' : 'text-white/20 hover:text-white/40'}`}
              >
                <LogIn className="w-3.5 h-3.5" /> Sign In
              </button>
              <button
                onClick={() => setIsLogin(false)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold relative z-10 uppercase transition-all ${!isLogin ? 'text-white' : 'text-white/20 hover:text-white/40'}`}
              >
                <UserPlus className="w-3.5 h-3.5" /> Join Us
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAuth} className="space-y-4">
              <AnimatePresence mode="popLayout">
                {!isLogin && (
                  <motion.div
                    key="name"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="relative"
                  >
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[#ff3366]">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter Hero Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-14 pr-6 py-4 bg-black/20 border border-white/5 rounded-2xl focus:outline-none focus:border-[#ff3366]/50 focus:ring-1 focus:ring-[#ff3366]/50 transition-all text-white font-medium placeholder:text-white/10"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
                
              <div className="relative">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-white/10">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  placeholder="Magical Email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-black/20 border border-white/5 rounded-2xl focus:outline-none focus:border-[#ff3366]/50 focus:ring-1 focus:ring-[#ff3366]/50 transition-all text-white font-medium placeholder:text-white/10"
                />
              </div>
                
              <div className="relative">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-white/10">
                  <LogIn className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  placeholder="Secret Code"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-black/20 border border-white/5 rounded-2xl focus:outline-none focus:border-[#ff3366]/50 focus:ring-1 focus:ring-[#ff3366]/50 transition-all text-white font-medium placeholder:text-white/10"
                />
              </div>
              
              <motion.button
                whileHover={{ scale: 1.01, boxShadow: "0 0 30px rgba(255,51,102,0.3)" }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                className="w-full mt-6 py-5 rounded-2xl bg-gradient-to-r from-[#ff3366] to-[#aa00ff] text-white text-lg font-space-mono font-bold shadow-[0_10px_30px_rgba(0,0,0,0.3)] transition-all flex items-center justify-center gap-3 group relative overflow-hidden"
              >
                <span className="relative z-10">{isLogin ? "Enter the Realm" : "Begin Adventure"}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform relative z-10" />
              </motion.button>
            </form>
            
            <p className="text-center mt-8 text-white/10 text-xs font-medium">
              {isLogin ? "New hero in town?" : "Already part of the guild?"}{" "}
              <button 
                onClick={() => setIsLogin(!isLogin)}
                className="text-[#ff3366]/60 font-bold hover:text-[#ff3366] ml-1 transition-colors"
              >
                {isLogin ? "Join the Quest" : "Sign In"}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
