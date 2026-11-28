"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

// motion.create() per element type, built once at module scope so renders keep a stable component identity
const tags = {
  div: motion.create("div"),
  h1: motion.create("h1"),
  h2: motion.create("h2"),
  p: motion.create("p"),
  nav: motion.create("nav"),
  li: motion.create("li"),
  img: motion.create("img"),
} as const;

type FadeInProps = {
  children?: ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  as?: keyof typeof tags;
  className?: string;
  style?: React.CSSProperties;
};

export function FadeIn({ children, delay = 0, duration = 0.6, x = 0, y = 30, as = "div", className, style }: FadeInProps) {
  // The server HTML carries the hidden initial style, so globals.css forces [data-fade] visible unless the page's
  // inline script has added the `js` class to <html> (and always in print). No flash, no hydration mismatch.
  const Tag = tags[as] as typeof tags.div;
  return (
    <Tag
      className={className}
      style={style}
      data-fade=""
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "50px", amount: 0 }}
      transition={{ duration, delay, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </Tag>
  );
}
