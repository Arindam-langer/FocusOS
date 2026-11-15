'use client';

import { motion } from 'framer-motion';
import { pageVariants } from '@/lib/motion';

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex flex-col flex-1 h-full w-full"
    >
      {children}
    </motion.div>
  );
}
