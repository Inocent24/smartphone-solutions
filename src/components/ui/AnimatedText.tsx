"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

function Char({ ch, index, total, progress }: { ch: string; index: number; total: number; progress: MotionValue<number> }) {
  const start = index / total;
  const end = (index + 1) / total;
  const opacity = useTransform(progress, [start, end], [0.4, 1]);
  return (
    <span className="relative">
      <span className="invisible">{ch}</span>
      <motion.span className="absolute left-0 top-0" style={{ opacity }}>
        {ch}
      </motion.span>
    </span>
  );
}

/** Character-by-character scroll reveal: each character moves from 40% to full opacity as the paragraph scrolls through. */
export function AnimatedText({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.2"] });
  const chars = Array.from(text);
  // words stay unbroken so wrapping looks normal; characters inside are animated
  let i = 0;
  const words = text.split(" ");
  return (
    <p ref={ref} className={className} style={style} aria-label={text}>
      {words.map((w, wi) => {
        const nodes = Array.from(w).map((ch) => <Char key={i} ch={ch} index={i++} total={chars.length} progress={scrollYProgress} />);
        const space = wi < words.length - 1 ? <Char key={i} ch=" " index={i++} total={chars.length} progress={scrollYProgress} /> : null;
        return (
          <span key={wi} aria-hidden className="inline-block whitespace-pre">
            {nodes}
            {space}
          </span>
        );
      })}
    </p>
  );
}
