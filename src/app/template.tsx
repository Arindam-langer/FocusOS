'use client';

import { motion } from 'framer-motion';

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="flex flex-col flex-1 h-full w-full"
    >
      {children}
    </motion.div>
  );
}
