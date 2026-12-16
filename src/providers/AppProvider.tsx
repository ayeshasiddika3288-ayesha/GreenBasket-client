"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
