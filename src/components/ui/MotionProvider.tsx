"use client";

import { MotionConfig } from "framer-motion";

/** Framer Motion drops transform animations when the visitor prefers reduced motion; fades remain. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
