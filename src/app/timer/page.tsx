'use client';

import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Flame, Settings2 } from 'lucide-react';
import { TimerMode, useTimerStore } from '@/store/useTimerStore';
import { useCoreStore } from '@/store/useCoreStore';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function TimerPage() {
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
    setDurations,
  } = useTimerStore();

  const { isZenMode } = useCoreStore();

  const [showSettings, setShowSettings] = useState(false);
  const [workInput, setWorkInput] = useState(Math.floor(workDuration / 60));
  const [shortInput, setShortInput] = useState(Math.floor(shortBreakDuration / 60));
  const [longInput, setLongInput] = useState(Math.floor(longBreakDuration / 60));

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

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setDurations(workInput || 25, shortInput || 5, longInput || 15);
    setShowSettings(false);
  };

  const currentTotal =
    mode === 'work'
      ? workDuration
      : mode === 'shortBreak'
      ? shortBreakDuration
      : longBreakDuration;

  const progressPercent = Math.min(100, Math.max(0, ((currentTotal - timeLeft) / currentTotal) * 100));

  if (isZenMode) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#050507] h-full w-full select-none">
        <div className="text-center space-y-8 max-w-xl w-full">
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
            {mode === 'work' ? 'Focus Work' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
          </span>

          <div className="text-8xl md:text-9xl font-extralight tracking-tighter text-zinc-100 font-mono tabular-nums">
            {formatTime(timeLeft)}
          </div>

          <div className="w-full h-1.5 bg-zinc-800/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-center space-x-4 pt-4">
            {!isRunning ? (
              <button
                onClick={startTimer}
                className="flex items-center space-x-2 bg-zinc-100 text-zinc-900 px-8 py-3 rounded-xl text-sm font-semibold hover:bg-white transition-colors cursor-pointer shadow-xl"
              >
                <Play className="w-4 h-4 fill-zinc-900" />
                <span>Start</span>
              </button>
            ) : (
              <button
                onClick={pauseTimer}
                className="flex items-center space-x-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-8 py-3 rounded-xl text-sm font-semibold hover:bg-amber-500/30 transition-colors cursor-pointer"
              >
                <Pause className="w-4 h-4 fill-amber-300" />
                <span>Pause</span>
              </button>
            )}

            <button
              onClick={resetTimer}
              className="p-3 bg-zinc-900 text-zinc-400 hover:text-zinc-100 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Focus Mode</span>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-1">Pomodoro Timer</h1>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center space-x-1.5 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
          >
            <Settings2 className="w-4 h-4" />
            <span>Timer Settings</span>
          </button>
        </header>

        {showSettings && (
          <form onSubmit={handleSaveSettings} className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-200">Custom Intervals (Minutes)</h3>
            <div className="grid grid-cols-3 gap-4 text-xs font-mono">
              <div>
                <label className="block text-zinc-500 mb-1">Focus Work</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={workInput}
                  onChange={(e) => setWorkInput(Number(e.target.value))}
                  className="w-full bg-zinc-800 text-zinc-200 border border-zinc-700 rounded px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-zinc-600"
                />
              </div>
              <div>
                <label className="block text-zinc-500 mb-1">Short Break</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={shortInput}
                  onChange={(e) => setShortInput(Number(e.target.value))}
                  className="w-full bg-zinc-800 text-zinc-200 border border-zinc-700 rounded px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-zinc-600"
                />
              </div>
              <div>
                <label className="block text-zinc-500 mb-1">Long Break</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={longInput}
                  onChange={(e) => setLongInput(Number(e.target.value))}
                  className="w-full bg-zinc-800 text-zinc-200 border border-zinc-700 rounded px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-zinc-600"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-xs text-zinc-500 hover:text-zinc-300 px-3 py-1.5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-zinc-100 text-zinc-900 text-xs font-semibold px-4 py-1.5 rounded-md hover:bg-white cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}

        {/* Main Focus Display Card */}
        <div className="bg-[#0f0f12] border border-[#27272a] rounded-2xl p-10 flex flex-col items-center justify-center space-y-8 relative overflow-hidden">
          {/* Top Mode Tabs */}
          <div className="flex items-center space-x-2 bg-zinc-900/90 p-1.5 rounded-xl text-xs font-mono border border-zinc-800">
            {[
              { key: 'work', label: 'Focus Work' },
              { key: 'shortBreak', label: 'Short Break' },
              { key: 'longBreak', label: 'Long Break' },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setMode(item.key as TimerMode)}
                className={`px-4 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  mode === item.key
                    ? 'bg-zinc-100 text-zinc-900 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Large Countdown */}
          <div className="text-7xl md:text-8xl font-extralight tracking-tighter text-zinc-100 font-mono tabular-nums py-4">
            {formatTime(timeLeft)}
          </div>

          {/* Sleek Progress Track */}
          <div className="w-full max-w-md h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Action Controls */}
          <div className="flex items-center space-x-4 pt-4">
            {!isRunning ? (
              <button
                onClick={startTimer}
                className="flex items-center space-x-2 bg-zinc-100 text-zinc-900 px-8 py-3 rounded-xl text-sm font-semibold hover:bg-white transition-colors cursor-pointer shadow-lg"
              >
                <Play className="w-4 h-4 fill-zinc-900" />
                <span>Start Session</span>
              </button>
            ) : (
              <button
                onClick={pauseTimer}
                className="flex items-center space-x-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-8 py-3 rounded-xl text-sm font-semibold hover:bg-amber-500/30 transition-colors cursor-pointer"
              >
                <Pause className="w-4 h-4 fill-amber-300" />
                <span>Pause</span>
              </button>
            )}

            <button
              onClick={resetTimer}
              className="p-3 bg-zinc-900 text-zinc-400 hover:text-zinc-100 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sessions Summary Footer */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-4 flex items-center space-x-3">
            <div className="p-2.5 bg-amber-500/10 rounded-lg text-amber-400">
              <Flame className="w-5 h-5 fill-amber-400/20" />
            </div>
            <div>
              <span className="text-xs text-zinc-500 font-mono uppercase">Completed Streak</span>
              <p className="text-lg font-bold text-zinc-100">{completedSessions} Focus Sessions</p>
            </div>
          </div>

          <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-4 flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/10 rounded-lg text-emerald-400">
              <span className="text-sm font-mono font-bold">MIN</span>
            </div>
            <div>
              <span className="text-xs text-zinc-500 font-mono uppercase">Total Focused Time</span>
              <p className="text-lg font-bold text-zinc-100">
                {Math.floor((completedSessions * workDuration) / 60)} Minutes
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
