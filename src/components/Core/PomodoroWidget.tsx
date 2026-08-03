'use client';

import React, { useEffect } from 'react';
import { Play, Pause, RotateCcw, Timer as TimerIcon, Flame } from 'lucide-react';
import { TimerMode, useTimerStore } from '@/store/useTimerStore';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function PomodoroWidget() {
  const {
    mode,
    timeLeft,
    isRunning,
    completedSessions,
    workDuration,
    shortBreakDuration,
    longBreakDuration,
    startTimer,
    pauseTimer,
    resetTimer,
    tick,
    setMode,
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

  const currentTotal =
    mode === 'work'
      ? workDuration
      : mode === 'shortBreak'
      ? shortBreakDuration
      : longBreakDuration;

  const progressPercent = Math.min(100, Math.max(0, ((currentTotal - timeLeft) / currentTotal) * 100));

  return (
    <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-4 space-y-4 hover:border-zinc-700 transition-colors group">
      {/* Widget Header */}
      <div className="flex items-center justify-between text-zinc-100">
        <div className="flex items-center space-x-2">
          <TimerIcon className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-medium">Pomodoro</span>
        </div>
        <div className="flex items-center space-x-1 text-xs text-amber-400 font-mono" title="Completed Focus Sessions">
          <Flame className="w-3.5 h-3.5 fill-amber-400/20" />
          <span>{completedSessions}</span>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-3 gap-1 bg-zinc-900/80 p-1 rounded-lg text-[11px] font-mono">
        {[
          { key: 'work', label: 'Focus' },
          { key: 'shortBreak', label: 'Short' },
          { key: 'longBreak', label: 'Long' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setMode(item.key as TimerMode)}
            className={`py-1 rounded text-center transition-colors cursor-pointer ${
              mode === item.key
                ? 'bg-zinc-800 text-zinc-100 font-medium'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Timer Countdown Display */}
      <div className="space-y-2 text-center py-1">
        <div className="text-4xl font-light tabular-nums tracking-tight text-zinc-100 font-mono">
          {formatTime(timeLeft)}
        </div>
        {/* Progress Bar */}
        <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        {!isRunning ? (
          <button
            onClick={startTimer}
            className="flex-1 flex items-center justify-center space-x-1.5 bg-zinc-100 text-zinc-900 text-xs font-semibold py-1.5 rounded-md hover:bg-white transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-zinc-900" />
            <span>Start</span>
          </button>
        ) : (
          <button
            onClick={pauseTimer}
            className="flex-1 flex items-center justify-center space-x-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold py-1.5 rounded-md hover:bg-amber-500/30 transition-colors cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5 fill-amber-300" />
            <span>Pause</span>
          </button>
        )}

        <button
          onClick={resetTimer}
          className="flex items-center justify-center p-1.5 bg-zinc-900 text-zinc-400 hover:text-zinc-100 border border-[#27272a] rounded-md hover:bg-zinc-800 transition-colors cursor-pointer"
          title="Reset Timer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
