import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TimerMode = 'work' | 'shortBreak' | 'longBreak';

const MODE_DURATIONS: Record<TimerMode, number> = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

interface TimerState {
  mode: TimerMode;
  timeLeft: number;
  isRunning: boolean;
  completedSessions: number;
  workDuration: number; // in seconds
  shortBreakDuration: number;
  longBreakDuration: number;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  tick: () => void;
  setMode: (mode: TimerMode) => void;
  setDurations: (work: number, shortBreak: number, longBreak: number) => void;
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      mode: 'work',
      timeLeft: MODE_DURATIONS.work,
      isRunning: false,
      completedSessions: 0,
      workDuration: MODE_DURATIONS.work,
      shortBreakDuration: MODE_DURATIONS.shortBreak,
      longBreakDuration: MODE_DURATIONS.longBreak,

      startTimer: () => set({ isRunning: true }),
      pauseTimer: () => set({ isRunning: false }),
      resetTimer: () => {
        const { mode, workDuration, shortBreakDuration, longBreakDuration } = get();
        const duration =
          mode === 'work'
            ? workDuration
            : mode === 'shortBreak'
            ? shortBreakDuration
            : longBreakDuration;
        set({ isRunning: false, timeLeft: duration });
      },
      tick: () => {
        const { timeLeft, mode, isRunning, completedSessions, workDuration, shortBreakDuration, longBreakDuration } = get();
        if (!isRunning) return;

        if (timeLeft > 1) {
          set({ timeLeft: timeLeft - 1 });
        } else {
          // Timer finished
          if (mode === 'work') {
            const nextSessions = completedSessions + 1;
            const nextMode = nextSessions % 4 === 0 ? 'longBreak' : 'shortBreak';
            const nextDuration = nextMode === 'longBreak' ? longBreakDuration : shortBreakDuration;
            set({
              mode: nextMode,
              timeLeft: nextDuration,
              isRunning: false,
              completedSessions: nextSessions,
            });
          } else {
            set({
              mode: 'work',
              timeLeft: workDuration,
              isRunning: false,
            });
          }
        }
      },
      setMode: (mode: TimerMode) => {
        const { workDuration, shortBreakDuration, longBreakDuration } = get();
        const duration =
          mode === 'work'
            ? workDuration
            : mode === 'shortBreak'
            ? shortBreakDuration
            : longBreakDuration;
        set({ mode, timeLeft: duration, isRunning: false });
      },
      setDurations: (work: number, shortBreak: number, longBreak: number) => {
        const { mode } = get();
        const workSec = work * 60;
        const shortSec = shortBreak * 60;
        const longSec = longBreak * 60;
        const currentSec =
          mode === 'work' ? workSec : mode === 'shortBreak' ? shortSec : longSec;

        set({
          workDuration: workSec,
          shortBreakDuration: shortSec,
          longBreakDuration: longSec,
          timeLeft: currentSec,
          isRunning: false,
        });
      },
    }),
    {
      name: 'focusos-timer-storage',
    }
  )
);
