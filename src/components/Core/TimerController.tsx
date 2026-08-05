'use client';

import React, { useEffect } from 'react';
import { BellOff, Play, Volume2 } from 'lucide-react';
import { useTimerStore } from '@/store/useTimerStore';
import { formatTime } from '@/utils/timer';

export function TimerController() {
  const {
    mode,
    timeLeft,
    isRunning,
    isAlarmActive,
    tick,
    stopAlarm,
    startTimer,
  } = useTimerStore();

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        tick();
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, tick]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    if (isAlarmActive) {
      document.title = 'Session Complete! | FocusOS';
    } else if (isRunning) {
      const modeLabel = mode === 'work' ? 'Focus' : 'Break';
      document.title = `(${formatTime(timeLeft)}) ${modeLabel} | FocusOS`;
    } else {
      document.title = 'FocusOS';
    }
  }, [isRunning, isAlarmActive, timeLeft, mode]);

  if (!isAlarmActive) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce">
      <div className="bg-red-950/90 border border-red-500/50 text-red-100 p-4 rounded-xl shadow-2xl flex items-center space-x-4 backdrop-blur-md">
        <div className="p-2 bg-red-500/20 rounded-lg animate-pulse">
          <Volume2 className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h4 className="text-xs font-mono uppercase tracking-wider font-semibold text-red-300">
            Session Ended
          </h4>
          <p className="text-sm font-medium">Pomodoro alarm sounding.</p>
        </div>
        <div className="flex items-center space-x-2 pl-2">
          <button
            onClick={stopAlarm}
            className="flex items-center space-x-1 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <BellOff className="w-3.5 h-3.5" />
            <span>Stop Alarm</span>
          </button>
          <button
            onClick={startTimer}
            className="flex items-center space-x-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer border border-zinc-700"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Start Next</span>
          </button>
        </div>
      </div>
    </div>
  );
}
