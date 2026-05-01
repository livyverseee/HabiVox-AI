"use client";

import { motion } from "framer-motion";

export function SectionShell({
  children,
  className = "",
  sectionRef
}: {
  children: React.ReactNode;
  className?: string;
  sectionRef?: React.RefObject<HTMLElement | null>;
}) {
  return (
    <section
      ref={sectionRef}
      className={`h-screen snap-start relative flex items-center justify-center overflow-hidden w-full ${className}`}
    >
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ amount: 0.3 }}
        transition={{ duration: 0.8 }}
        className="w-full h-full max-w-[1400px] px-8 relative z-10 flex flex-col items-center justify-center"
      >
        {children}
      </motion.div>
    </section>
  );
}
