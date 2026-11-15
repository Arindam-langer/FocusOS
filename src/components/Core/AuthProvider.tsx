"use client";

import { SessionProvider } from "next-auth/react";
import React from "react";
import { MotionConfig } from "framer-motion";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <MotionConfig reducedMotion="user">
        {children}
      </MotionConfig>
    </SessionProvider>
  );
}
