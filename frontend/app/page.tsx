"use client";

import { useEffect, useState, useRef } from "react";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { FocusModeOverlay } from "@/components/FocusModeOverlay";
import { GoalBankSection } from "@/components/GoalBankSection";
import { TasksSection } from "@/components/TasksSection";
import { VoiceSection } from "@/components/VoiceSection";
import { PomodoroSection } from "@/components/PomodoroSection";
import { LanguageSelector } from "@/components/LanguageSelector";
import { FloatingDecor } from "@/components/FloatingDecor";
import { CursorSparkles } from "@/components/CursorSparkles";
import { parseVoiceCommand } from "@/lib/api";
import {
  addTask as addTaskService,
  claimCoin as claimCoinService,
  deleteTask as deleteTaskService,
  hydrateDB,
  toggleTask as toggleTaskService,
  updateGoal as updateGoalService
} from "@/lib/services";
import { LayoutDashboard, CheckSquare, Mic, Timer, Flame, LogIn as AuthIcon } from "lucide-react";
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from "framer-motion";

type Goal = { name: string; goal_title: string; goal_days: number; current_day: number; last_claim_date: string };
type Task = { id: string; title: string; time: string; completed: boolean; date?: string };

const today = () => new Date().toISOString().split("T")[0];

export default function HomePage() {
  const [language, setLanguage] = useState("en");
  const [activeTab, setActiveTab] = useState("dashboard");

  const [goal, setGoal] = useState<Goal>({ name: "Adventurer", goal_title: "", goal_days: 21, current_day: 0, last_claim_date: "" });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");

  const [isFocusModeOpen, setIsFocusModeOpen] = useState(false);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [pomodoroPhase, setPomodoroPhase] = useState<"focus" | "break">("focus");
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [pomodoroCycle, setPomodoroCycle] = useState(1);

  const [transcript, setTranscript] = useState("");
  const [actionResult, setActionResult] = useState("");
  const [listening, setListening] = useState(false);
  const [processing, setProcessing] = useState(false);

  const mainRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ container: mainRef });
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const claimedToday = goal.last_claim_date === today();

  useEffect(() => {
    const { user, tasks: storedTasks } = hydrateDB();
    setGoal({ ...user, last_claim_date: user.last_claim_date || "" });
    setTasks(storedTasks);
  }, []);

  const t: Record<string, any> = {
    overview: { en: "Overview", ta: "கண்ணோட்டம்", hi: "अवलोकन" },
    quests: { en: "Quests", ta: "பணிகள்", hi: "मिशन" },
    focus: { en: "Deep Focus", ta: "ஆழ்ந்த கவனம்", hi: "கவனச்சிதறல் இல்லாத" },
    oracle: { en: "Oracle", ta: "ஆரக்கிள்", hi: "भविष्यवाणी" },
    actionAdd: { en: "Task added successfully", ta: "பணி வெற்றிகரமாக சேர்க்கப்பட்டது", hi: "कार्य सफलतापूर्वक जोड़ा गया" },
    actionFocus: { en: "Starting focus mode...", ta: "கவனம் பயன்முறை தொடங்குகிறது...", hi: "फोकस मोड शुरू हो रहा है..." },
    actionUnknown: { en: "Command not recognized", ta: "கட்டளை அடையாளம் காணப்படவில்லை", hi: "आदेश पहचाना नहीं गया" },
    enterVoid: { en: "Enter the Void", ta: "வெற்றிடத்திற்குள் நுழையுங்கள்", hi: "शून्य में प्रवेश करें" },
    focusDesc: {
      en: "Step into the void. A realm free of distractions to conquer your greatest quests.",
      ta: "உங்கள் முக்கியமான பணிகளில் கவனம் செலுத்த, கவனச்சிதறல் இல்லாத சூழலுக்குள் நுழையுங்கள்.",
      hi: "अपने सबसे महत्वपूर्ण कार्यों पर ध्यान केंद्रित करने के लिए व्याकुलता-मुक्त वातावरण दर्ज करें।"
    }
  };

  const getT = (key: string) => t[key]?.[language] || t[key]?.en || key;

  // Pomodoro Timer Logic
  useEffect(() => {
    if (!pomodoroRunning) return;
    const id = setInterval(() => {
      setPomodoroSeconds((s) => {
        if (s > 0) return s - 1;
        const next = pomodoroPhase === "focus" ? "break" : "focus";
        setPomodoroPhase(next);
        if (next === "focus") setPomodoroCycle((c) => (c % 4) + 1);
        return next === "focus" ? 25 * 60 : 5 * 60;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pomodoroRunning, pomodoroPhase]);

  const claimCoin = async () => {
    if (claimedToday) return;
    const updated = claimCoinService();
    setGoal({ ...updated, last_claim_date: updated.last_claim_date || "" });
  };

  const addTask = async (date: string) => {
    const created = addTaskService({ title: newTask, time: "", completed: false });
    if (!created) return;
    created.date = date;
    setTasks((prev) => [...prev, created]);
    setNewTask("");
  };

  const toggleTask = async (task: Task) => {
    toggleTaskService(task.id);
    setTasks((prev) => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t));
  };

  const removeTask = async (id: string) => {
    deleteTaskService(id);
    setTasks((prev) => prev.filter(t => t.id !== id));
  };

  const handleVoice = async () => {
    const Recognition = (window as Window & { webkitSpeechRecognition?: any }).webkitSpeechRecognition;
    if (!Recognition) {
      alert("Voice recognition not supported in this browser.");
      return;
    }
    const recognition = new Recognition();
    recognition.lang = language === "en" ? "en-US" : language === "ta" ? "ta-IN" : "hi-IN";
    recognition.start();
    setListening(true);
    setTranscript("");
    setActionResult("");

    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript as string;
      setTranscript(text);
      setListening(false);
      setProcessing(true);

      try {
        let parsed;
        try {
          parsed = await parseVoiceCommand(text);
        } catch (err) {
          // Fallback simple parsing if backend is down
          console.warn("Backend unavailable, using local parser");
          const lowerText = text.toLowerCase();
          if (lowerText.includes("add") || lowerText.includes("quest") || lowerText.includes("task")) {
            parsed = { action: "add_task", task: text.replace(/add task|add quest|add/gi, "").trim() };
          } else if (lowerText.includes("focus") || lowerText.includes("void")) {
            parsed = { action: "start_focus" };
          } else {
            parsed = { action: "unknown" };
          }
        }

        if (parsed.action === "add_task" && parsed.task) {
          const created = addTaskService({ title: parsed.task, time: parsed.time || "", completed: false });
          if (created) {
            created.date = today();
            setTasks((prev) => [...prev, created]);
            setActionResult(getT("actionAdd"));
          }
        }
        else if (parsed.action === "start_focus") {
          setActionResult(getT("actionFocus"));
          setTimeout(() => setIsFocusModeOpen(true), 1500);
        }
        else {
          setActionResult(getT("actionUnknown"));
        }
      } catch (err) {
        console.error(err);
        setActionResult(getT("actionUnknown"));
      } finally {
        setProcessing(false);
        setTimeout(() => {
          setTranscript("");
          setActionResult("");
        }, 4000);
      }
    };

    recognition.onerror = () => {
      setListening(false);
      setProcessing(false);
    };
  };

  const navItems = [
    { id: "dashboard", icon: LayoutDashboard, label: "Overview" },
    { id: "voice", icon: Mic, label: "Oracle" },
    { id: "tasks", icon: CheckSquare, label: "Quests" },
    { id: "focus", icon: Timer, label: "Deep Focus" },
    { id: "auth", icon: AuthIcon, label: "Re-spec" },
  ];

  // Scrollytelling Parallax Transforms
  const blobY1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const blobY2 = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], [1, 1, 1, 0.8]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0510] font-sans text-white">
      <AnimatedBackground />
      <FloatingDecor />
      <CursorSparkles />

      {/* Scroll Progress Bar */}
      <motion.div className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#ff3366] to-[#aa00ff] z-[100] origin-left" style={{ scaleX }} />

      <LanguageSelector language={language} setLanguage={setLanguage} />

      <FocusModeOverlay
        isOpen={isFocusModeOpen}
        onExit={() => setIsFocusModeOpen(false)}
        language={language}
        tasks={tasks.filter(t => !t.completed)}
      />

      {/* Sidebar Navigation */}
      <nav className="w-24 lg:w-64 h-full border-r border-white/5 bg-[#150a21]/40 backdrop-blur-3xl flex flex-col items-center lg:items-start py-8 relative z-10 transition-all">
        <div className="flex items-center gap-4 mb-12 px-0 lg:px-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ff3366] to-[#aa00ff] flex items-center justify-center shadow-[0_0_20px_rgba(255,51,102,0.4)]">
            <Flame className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-space-mono font-bold text-white mb-2 tracking-tight flex items-center justify-center gap-1">
            HabiVox <span className="text-[#ff3366]">AI</span>
          </span>
        </div>

        <div className="flex flex-col w-full gap-2 px-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === "auth") {
                  window.location.href = "/auth";
                } else {
                  setActiveTab(item.id);
                }
              }}
              className={`flex items-center gap-4 px-4 py-4 rounded-2xl transition-all relative group ${activeTab === item.id
                ? "bg-white/10 text-white"
                : "text-white/40 hover:text-white hover:bg-white/5"
                }`}
            >
              {activeTab === item.id && (
                <motion.div layoutId="activeNav" className="absolute left-0 w-1 h-8 bg-[#ff3366] rounded-r-full shadow-[0_0_10px_rgba(255,51,102,0.8)]" />
              )}
              <item.icon className={`w-6 h-6 ${activeTab === item.id ? "text-[#ff3366]" : ""}`} />
              <span className="font-bold text-lg hidden lg:block">{item.label}</span>

              {/* Tooltip for collapsed mode */}
              <div className="lg:hidden absolute left-full ml-4 px-3 py-2 bg-[#1a0b2e] border border-white/10 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity text-sm font-bold whitespace-nowrap shadow-xl z-50">
                {item.label}
              </div>
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content Area */}
      <main ref={mainRef} className="flex-1 h-full overflow-x-hidden overflow-y-auto relative z-10 p-4 lg:p-8 scrollbar-hide scroll-smooth">
        <div className="max-w-[1600px] mx-auto h-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {activeTab === "dashboard" && (
                <motion.div style={{ opacity: contentOpacity }} className="relative pb-24 overflow-x-hidden">
                  {/* Floating Magical Elements (Parallax Scrollytelling) */}
                  <motion.div
                    style={{ y: blobY1 }}
                    animate={{ rotate: [0, 5, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-20 -right-20 w-64 h-64 bg-[#aa00ff]/20 rounded-full blur-[100px] pointer-events-none"
                  />
                  <motion.div
                    style={{ y: blobY2 }}
                    animate={{ rotate: [0, -10, 0] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute top-1/2 -left-32 w-80 h-80 bg-[#ff007f]/10 rounded-full blur-[120px] pointer-events-none"
                  />

                  <div className="flex flex-col gap-12 relative z-10">
                    {/* Hero Section with Scroll Reveal - FIRST as requested */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 50 }}
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full perspective-2000"
                    >
                      <motion.div
                        whileHover={{ rotateX: 2, rotateY: -2 }}
                        className="transition-all duration-500"
                      >
                        <GoalBankSection
                          goal={goal}
                          claimedToday={claimedToday}
                          onClaim={claimCoin}
                          onUpdateGoal={(name, goal_title, days) => {
                            const updated = updateGoalService(name, goal_title, days);
                            setGoal(prev => ({ ...prev, name: updated.name, goal_title: updated.goal_title, goal_days: updated.goal_days }));
                          }}
                          language={language}
                        />
                      </motion.div>
                    </motion.div>

                    {/* Voice Interface: Oracle moved here as requested */}
                    <motion.div
                      initial={{ opacity: 0, y: -50 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full max-w-4xl mx-auto"
                    >
                      <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-[#ff007f] to-[#aa00ff] rounded-[52px] blur opacity-10 group-hover:opacity-20 transition duration-1000 group-hover:duration-200"></div>
                        <VoiceSection listening={listening} processing={processing} transcript={transcript} actionResult={actionResult} onListen={handleVoice} language={language} />
                      </div>
                    </motion.div>

                    {/* Main Grid: Scroll Reveal Quests and Timer */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                      <motion.div
                        initial={{ opacity: 0, x: -100 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="lg:col-span-8 flex flex-col gap-8"
                      >
                        <TasksSection tasks={tasks} newTask={newTask} setNewTask={setNewTask} onAdd={addTask} onToggle={toggleTask} onDelete={removeTask} language={language} />
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 100 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="lg:col-span-4 sticky top-12"
                      >
                        <PomodoroSection
                          phase={pomodoroPhase}
                          cycle={pomodoroCycle}
                          seconds={pomodoroSeconds}
                          running={pomodoroRunning}
                          onStart={() => setPomodoroRunning(true)}
                          onPause={() => setPomodoroRunning(false)}
                          onRestart={() => setPomodoroSeconds(pomodoroPhase === "focus" ? 25 * 60 : 5 * 60)}
                          onSkip={() => {
                            const next = pomodoroPhase === "focus" ? "break" : "focus";
                            setPomodoroPhase(next);
                            if (next === "focus") setPomodoroCycle((c) => (c % 4) + 1);
                            setPomodoroSeconds(next === "focus" ? 25 * 60 : 5 * 60);
                          }}
                          language={language}
                        />
                      </motion.div>
                    </div>

                    {/* Bottom Space */}
                    <div className="h-12" />
                  </div>
                </motion.div>
              )}

              {activeTab === "tasks" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="h-full"
                >
                  <TasksSection tasks={tasks} newTask={newTask} setNewTask={setNewTask} onAdd={addTask} onToggle={toggleTask} onDelete={removeTask} language={language} />
                </motion.div>
              )}

              {activeTab === "focus" && (
                <div className="h-full flex items-center justify-center py-12">
                  <motion.div
                    initial={{ opacity: 0, rotateY: 90 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    transition={{ duration: 1, type: "spring" }}
                    className="bg-[#0d0415]/80 backdrop-blur-3xl border-2 border-[#ff3366]/20 rounded-[64px] p-20 text-center shadow-[0_0_100px_rgba(255,51,102,0.1)] flex flex-col items-center max-w-4xl w-full relative overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-screen pointer-events-none group-hover:scale-110 transition-transform duration-[10s]"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#ff3366]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>

                    <h2 className="text-6xl font-black mb-8 text-white tracking-tight relative z-10">
                      <span className="text-[#ff3366] block mb-2">Deep Focus</span>
                      Mode
                    </h2>
                    <p className="text-white/60 font-medium mb-12 max-w-lg text-lg relative z-10">
                      {getT("focusDesc")}
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setIsFocusModeOpen(true)}
                      className="px-10 py-5 rounded-[24px] bg-[#ff3366] text-white text-xl font-bold shadow-[0_0_20px_rgba(255,51,102,0.4)] transition-all relative z-10 border border-white/20"
                    >
                      {getT("enterVoid")}
                    </motion.button>
                  </motion.div>
                </div>
              )}

              {activeTab === "voice" && (
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full"
                >
                  <VoiceSection listening={listening} processing={processing} transcript={transcript} actionResult={actionResult} onListen={handleVoice} language={language} />
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
