"use client";

import { motion } from "framer-motion";
import { Globe } from "lucide-react";
import { useState } from "react";

const languages = [
  { code: "en", name: "English" },
  { code: "ta", name: "Tamil" },
  { code: "hi", name: "Hindi" },
];

export function LanguageSelector({
  language,
  setLanguage
}: {
  language: string;
  setLanguage: (lang: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed top-6 right-6 z-50">
      <div className="relative">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-[#1a0b2e]/60 backdrop-blur-xl border border-white/20 rounded-full shadow-lg text-white font-bold hover:bg-white/10 transition-all"
        >
          <Globe className="w-4 h-4 text-[#aa00ff]" />
          <span>{languages.find(l => l.code === language)?.name}</span>
        </motion.button>
        
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute top-full right-0 mt-2 bg-[#1a0b2e]/90 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-[0_0_40px_rgba(170,0,255,0.2)] p-2 flex flex-col min-w-[140px]"
          >
            {languages.map(lang => (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code);
                  setIsOpen(false);
                }}
                className={`px-4 py-3 text-left rounded-xl text-sm font-bold transition-all ${
                  language === lang.code ? "bg-[#aa00ff]/20 text-[#e0aaff] border border-[#aa00ff]/30" : "hover:bg-white/5 text-white/60 hover:text-white"
                }`}
              >
                {lang.name}
              </button>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
