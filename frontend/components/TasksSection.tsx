"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Circle, Plus, Trash2, Clock, CheckCircle, Wand2, Sparkles, Book } from "lucide-react";
import { useState, useMemo } from "react";

type Task = { id: string; title: string; time: string; completed: boolean; date?: string };

export function TasksSection({
  tasks,
  newTask,
  setNewTask,
  onAdd,
  onToggle,
  onDelete,
  language
}: {
  tasks: Task[];
  newTask: string;
  setNewTask: (v: string) => void;
  onAdd: (date: string) => Promise<void>;
  onToggle: (task: Task) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  language: string;
}) {
  const today = new Date().toISOString().split("T")[0];
  const todaysTasks = useMemo(() => tasks.filter(t => !t.date || t.date === today), [tasks, today]);

  const completedCount = todaysTasks.filter(t => t.completed).length;
  const totalCount = todaysTasks.length;

  const [isAdding, setIsAdding] = useState(false);

  const t: Record<string, any> = {
    daily: { en: "Daily", ta: "தினசரி", hi: "दैनिक" },
    quests: { en: "Quests", ta: "பணிகள்", hi: "मिशन" },
    desc: {
      en: "Track your daily adventures. Every quest completed brings you closer to ultimate mastery.",
      ta: "உங்கள் தினசரி சாகசங்களைத் தொடங்குங்கள். ஒவ்வொரு பணியும் உங்களை முழுமைக்கு அழைத்துச் செல்லும்.",
      hi: "अपने दैनिक साहसिक कार्यों को शुरू करें। प्रत्येक पूरा किया गया मिशन आपको महारत के करीब लाता है।"
    },
    vanquished: { en: "Finished", ta: "முடிக்கப்பட்டது", hi: "पूरा हुआ" },
    empty: {
      en: "Your quest log is empty. Take a rest, or declare a new quest.",
      ta: "உங்கள் பணி பட்டியல் காலியாக உள்ளது. ஓய்வு எடுங்கள் அல்லது புதிய பணியைத் தொடங்குங்கள்.",
      hi: "आपकी मिशन सूची खाली है। आराम करें, या एक नया मिशन शुरू करें।"
    },
    placeholder: { en: "Add a new quest...", ta: "புதிய பணியை அறிவிக்கவும்...", hi: "एक नया मिशन घोषित करें..." },
    add: { en: "Add", ta: "சேர்க்க", hi: "जोड़ें" }
  };

  const getT = (key: string) => t[key]?.[language] || t[key]?.en || key;

  return (
    <div className="w-full h-full bg-[#150a21]/60 backdrop-blur-2xl rounded-[48px] border border-white/10 shadow-2xl p-6 lg:p-10 relative overflow-hidden group will-change-transform">
      {/* Magical Background Image */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542281286-9e0a16bb7366?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-screen pointer-events-none group-hover:scale-105 transition-transform duration-[2s]" />
      
      {/* Subtle Decorative Glows */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#ff3366]/5 rounded-full blur-[40px] pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#aa00ff]/5 rounded-full blur-[40px] pointer-events-none" />

      <div className="flex flex-col lg:flex-row gap-8 h-full relative z-10">
        {/* Header/Title Area */}
        <div className="flex flex-col items-start w-full lg:w-1/3 shrink-0">
          <motion.h2
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight"
          >
            {getT("daily")} <span className="block text-[#ff3366]">{getT("quests")}</span>
          </motion.h2>

          <p className="mt-4 text-white/50 text-sm font-medium leading-relaxed">
            {getT("desc")}
          </p>

          <div className="mt-8 flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-4 py-3 backdrop-blur-md w-fit">
            <CheckCircle className="w-5 h-5 text-[#ff3366]" />
            <span className="text-white font-bold">{completedCount}/{totalCount}</span>
            <span className="text-white/60 text-sm font-medium">{getT("vanquished")}</span>
          </div>

          {/* Progress Bar */}
          <div className="h-2 w-full max-w-xs bg-white/5 rounded-full mt-6 overflow-hidden border border-white/5">
            <motion.div
              className="h-full bg-gradient-to-r from-[#ff3366] to-[#aa00ff] shadow-[0_0_15px_rgba(255,51,102,0.8)]"
              initial={{ width: 0 }}
              animate={{ width: totalCount === 0 ? 0 : `${(completedCount / totalCount) * 100}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Main Tasks Board */}
        <div className="w-full lg:w-2/3 flex flex-col min-h-[400px] relative">
          <AnimatePresence>
            {isAdding && (
              <motion.div
                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                animate={{ opacity: 1, height: "auto", scale: 1, marginBottom: 16 }}
                exit={{ opacity: 0, height: 0, scale: 0.95, marginBottom: 0 }}
                className="flex gap-3"
              >
                <input
                  className="flex-1 rounded-2xl px-5 py-4 bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-[#ff3366] focus:ring-1 focus:ring-[#ff3366] transition-all text-sm font-medium"
                  placeholder={getT("placeholder")}
                  value={newTask}
                  autoFocus
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && newTask.trim()) {
                      onAdd(today);
                      setIsAdding(false);
                    }
                  }}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    if (newTask.trim()) onAdd(today);
                    setIsAdding(false);
                  }}
                  className="px-6 rounded-2xl bg-[#ff3366] text-white font-bold text-sm shadow-[0_0_15px_rgba(255,51,102,0.4)] transition-all"
                >
                  {getT("add")}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-[#ff3366]/50 scrollbar-track-transparent">
            <AnimatePresence mode="popLayout">
              {todaysTasks.length === 0 && !isAdding ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center justify-center h-full text-center text-white/30 py-20 font-medium text-base"
                >
                  <div className="mb-6 relative">
                    <div className="absolute inset-0 bg-[#ff3366] blur-xl opacity-20 rounded-full" />
                    <CheckCircle className="w-16 h-16 text-[#ff3366]/40 relative z-10" />
                  </div>
                  <p className="max-w-[280px] leading-relaxed">
                    {getT("empty")}
                  </p>
                </motion.div>
              ) : (
                todaysTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95, x: -20 }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    transition={{ duration: 0.2 }}
                    className={`rounded-2xl p-4 flex items-center justify-between group transition-all border backdrop-blur-md ${task.completed
                      ? "bg-white/5 border-white/5 opacity-50"
                      : "bg-white/10 border-white/10 shadow-lg"
                      }`}
                  >
                    <div className="flex items-center gap-4 flex-1 overflow-hidden">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onToggle(task)}
                        className="focus:outline-none shrink-0"
                      >
                        {task.completed ? (
                          <Wand2 className="w-6 h-6 text-[#ff3366] filter drop-shadow-[0_0_8px_rgba(255,51,102,0.6)]" />
                        ) : (
                          <Sparkles className="w-6 h-6 text-white/30 group-hover:text-white transition-colors" />
                        )}
                      </motion.button>
                      <div className="flex flex-col min-w-0">
                        <span
                          className={`text-base font-bold transition-all truncate ${task.completed ? "line-through text-white/40" : "text-white"
                            }`}
                        >
                          {task.title}
                        </span>
                        {task.time && (
                          <span className="text-xs text-white/50 flex items-center gap-1.5 mt-1 font-medium">
                            <Clock className="w-3 h-3" /> {task.time}
                          </span>
                        )}
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => onDelete(task.id)}
                      className="text-white/20 hover:text-[#ff3366] focus:outline-none p-2 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                    >
                      <Trash2 className="w-5 h-5" />
                    </motion.button>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          {/* Floating Add Button */}
          {!isAdding && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.1, rotate: 12, boxShadow: "0 0 30px rgba(255,51,102,0.6)" }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsAdding(true)}
              className="absolute bottom-4 right-4 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff3366] to-[#aa00ff] text-white shadow-2xl flex items-center justify-center z-20 border border-white/20 group"
            >
              <Plus className="w-7 h-7 transition-transform group-hover:scale-125" />
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
