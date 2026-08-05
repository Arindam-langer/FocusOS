import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { playAlarmSound, stopAlarmSound, unlockAudio } from '@/utils/sound';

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
  isAlarmActive: boolean;
  soundEnabled: boolean;
  volume: number;
  completedSessions: number;
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  startTimer: () => void;
  pauseTimer: () => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  stopAlarm: () => void;
  toggleSound: () => void;
  setVolume: (val: number) => void;
  setQuickPreset: (minutes: number) => void;
  setCustomTime: (seconds: number) => void;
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
      isAlarmActive: false,
      soundEnabled: true,
      volume: 1.0,
      completedSessions: 0,
      workDuration: MODE_DURATIONS.work,
      shortBreakDuration: MODE_DURATIONS.shortBreak,
      longBreakDuration: MODE_DURATIONS.longBreak,

      startTimer: () => {
        unlockAudio();
        stopAlarmSound();
        set({ isRunning: true, isAlarmActive: false });
      },

      pauseTimer: () => {
        stopAlarmSound();
        set({ isRunning: false, isAlarmActive: false });
      },

      toggleTimer: () => {
        unlockAudio();
        const { isRunning, isAlarmActive } = get();
        stopAlarmSound();
        if (isAlarmActive) {
          set({ isAlarmActive: false, isRunning: false });
        } else if (isRunning) {
          set({ isRunning: false });
        } else {
          set({ isRunning: true });
        }
      },

      stopAlarm: () => {
        stopAlarmSound();
        set({ isAlarmActive: false });
      },

      toggleSound: () => {
        const next = !get().soundEnabled;
        if (!next) {
          stopAlarmSound();
        }
        set({ soundEnabled: next });
      },

      setVolume: (vol: number) => {
        set({ volume: Math.max(0, Math.min(1, vol)) });
      },

      setCustomTime: (seconds: number) => {
        stopAlarmSound();
        const validSecs = Math.max(1, Math.min(7200, seconds));
        const { mode } = get();
        if (mode === 'work') {
          set({ workDuration: validSecs, timeLeft: validSecs, isRunning: false, isAlarmActive: false });
        } else if (mode === 'shortBreak') {
          set({ shortBreakDuration: validSecs, timeLeft: validSecs, isRunning: false, isAlarmActive: false });
        } else {
          set({ longBreakDuration: validSecs, timeLeft: validSecs, isRunning: false, isAlarmActive: false });
        }
      },

      setQuickPreset: (minutes: number) => {
        get().setCustomTime(minutes * 60);
      },

      resetTimer: () => {
        stopAlarmSound();
        const { mode, workDuration, shortBreakDuration, longBreakDuration } = get();
        const duration =
          mode === 'work'
            ? workDuration
            : mode === 'shortBreak'
            ? shortBreakDuration
            : longBreakDuration;
        set({ isRunning: false, isAlarmActive: false, timeLeft: duration });
      },

      tick: () => {
        const {
          timeLeft,
          mode,
          isRunning,
          completedSessions,
          workDuration,
          shortBreakDuration,
          longBreakDuration,
          soundEnabled,
          volume,
        } = get();

        if (!isRunning) return;

        if (timeLeft > 1) {
          set({ timeLeft: timeLeft - 1 });
        } else {
          let nextSessions = completedSessions;
          let nextMode: TimerMode = mode;

          if (mode === 'work') {
            nextSessions = completedSessions + 1;
            nextMode = nextSessions % 4 === 0 ? 'longBreak' : 'shortBreak';
          } else {
            nextMode = 'work';
          }

          const nextDuration =
            nextMode === 'work'
              ? workDuration
              : nextMode === 'shortBreak'
              ? shortBreakDuration
              : longBreakDuration;

          set({
            mode: nextMode,
            timeLeft: nextDuration,
            isRunning: false,
            isAlarmActive: true,
            completedSessions: nextSessions,
          });

          if (soundEnabled) {
            playAlarmSound(volume);
          }

          if (typeof window !== 'undefined' && 'Notification' in window) {
            if (Notification.permission === 'granted') {
              new Notification('Pomodoro Session Complete', {
                body:
                  mode === 'work'
                    ? 'Focus work finished. Time for a break.'
                    : 'Break finished. Ready to focus.',
                icon: '/favicon.ico',
              });
            } else if (Notification.permission !== 'denied') {
              Notification.requestPermission();
            }
          }
        }
      },

      setMode: (mode: TimerMode) => {
        stopAlarmSound();
        const { workDuration, shortBreakDuration, longBreakDuration } = get();
        const duration =
          mode === 'work'
            ? workDuration
            : mode === 'shortBreak'
            ? shortBreakDuration
            : longBreakDuration;
        set({ mode, timeLeft: duration, isRunning: false, isAlarmActive: false });
      },

      setDurations: (work: number, shortBreak: number, longBreak: number) => {
        stopAlarmSound();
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
          isAlarmActive: false,
        });
      },
    }),
    {
      name: 'focusos-timer-storage',
    }
  )
);
