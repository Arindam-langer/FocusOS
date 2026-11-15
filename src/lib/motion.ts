import type { Transition, Variants } from 'framer-motion';

export const smoothSpring: Transition = {
  type: 'spring',
  visualDuration: 0.32,
  bounce: 0,
};

export const snappySpring: Transition = {
  type: 'spring',
  visualDuration: 0.22,
  bounce: 0.08,
};

export const fastExit: Transition = {
  duration: 0.16,
  ease: [0.32, 0.72, 0, 1],
};

export const floatingVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.96,
    y: 6,
    filter: 'blur(4px)',
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: snappySpring,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 4,
    filter: 'blur(2px)',
    transition: fastExit,
  },
};

export const panelVariants: Variants = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: smoothSpring },
  exit: { opacity: 0, x: -8, transition: fastExit },
};

export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, transition: fastExit },
};

export const listItemVariants: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', visualDuration: 0.3, bounce: 0.1 },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: fastExit,
  },
};

export const pageVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: smoothSpring },
  exit: { opacity: 0, y: -4, transition: fastExit },
};
