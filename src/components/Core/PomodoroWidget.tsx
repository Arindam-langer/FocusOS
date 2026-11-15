'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, RotateCcw, Timer as TimerIcon, Flame, BellOff, Volume2, VolumeX } from 'lucide-react';
import { TimerMode, useTimerStore } from '@/store/useTimerStore';
import { unlockAudio } from '@/utils/sound';
import { formatTime, parseTimeInput } from '@/utils/timer';
import { motion, AnimatePresence } from 'framer-motion';
import { snappySpring, fastExit } from '@/lib/motion';

export function PomodoroWidget() {
  const {
    mode,
    timeLeft,
    isRunning,
    isAlarmActive,
    soundEnabled,
    completedSessions,
    workDuration,
    shortBreakDuration,
    longBreakDuration,
    startTimer,
    pauseTimer,
    resetTimer,
    stopAlarm,
    toggleSound,
    setMode,
    setQuickPreset,
    setCustomTime,
  } = useTimerStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const currentTotal =
    mode === 'work'
      ? workDuration
      : mode === 'shortBreak'
      ? shortBreakDuration
      : longBreakDuration;

  const progressPercent = Math.min(100, Math.max(0, ((currentTotal - timeLeft) / currentTotal) * 100));

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleStartEditing = () => {
    if (isRunning || isAlarmActive) return;
    unlockAudio();
    setEditValue(formatTime(timeLeft));
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    setIsEditing(false);
    if (!editValue.trim()) return;
    const seconds = parseTimeInput(editValue);
    setCustomTime(seconds);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  const handleStartClick = () => {
    unlockAudio();
    startTimer();
  };

  return (
    <div
      className={`bg-[#0f0f12] border rounded-xl p-4 space-y-4 transition-all duration-300 group ${
        isAlarmActive
          ? 'border-red-500/80 bg-red-950/20 animate-pulse'
          : isRunning
          ? 'border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.08)]'
          : 'border-[#27272a] hover:border-zinc-700'
      }`}
    >
      {/* Widget Header */}
      <div className="flex items-center justify-between text-zinc-100">
        <div className="flex items-center space-x-2">
          <TimerIcon className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-medium">Pomodoro</span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              unlockAudio();
              toggleSound();
            }}
            className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 cursor-pointer"
            title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-600" />}
          </button>
          <div className="flex items-center space-x-1 text-xs text-amber-400 font-mono" title="Completed Focus Sessions">
            <Flame className="w-3.5 h-3.5 fill-amber-400/20" />
            <span>{completedSessions}</span>
          </div>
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
            onClick={() => {
              unlockAudio();
              setIsEditing(false);
              setMode(item.key as TimerMode);
            }}
            className="relative py-1 rounded text-center cursor-pointer"
          >
            {mode === item.key && (
              <motion.div
                layoutId="pomodoro-mode-pill"
                className="absolute inset-0 bg-zinc-800 rounded"
                transition={snappySpring}
              />
            )}
            <span
              className={`relative z-10 transition-colors ${
                mode === item.key
                  ? 'text-zinc-100 font-medium'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* Timer Countdown Display (Click digits to edit) */}
      <div className="space-y-2 text-center py-1 select-none">
        <AnimatePresence mode="wait" initial={false}>
          {isEditing ? (
            <motion.div
              key="edit"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: snappySpring }}
              exit={{ opacity: 0, y: -4, transition: fastExit }}
            >
              <input
                ref={inputRef}
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleSaveEdit}
                onKeyDown={handleInputKeyDown}
                className="text-4xl font-light tabular-nums tracking-tight text-emerald-400 font-mono bg-transparent border-b border-emerald-500 text-center w-28 mx-auto focus:outline-none"
              />
            </motion.div>
          ) : (
            <motion.div
              key="display"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: snappySpring }}
              exit={{ opacity: 0, transition: fastExit }}
            >
              <button
                onClick={isRunning ? pauseTimer : handleStartEditing}
                className="text-4xl font-light tabular-nums tracking-tight text-zinc-100 font-mono hover:text-emerald-400 transition-colors cursor-pointer block mx-auto"
                title={isRunning ? 'Click to Pause' : 'Click to Edit Time'}
              >
                {formatTime(timeLeft)}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Progress Bar */}
        <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 rounded-full ${
              isAlarmActive ? 'bg-red-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Quick Duration Presets */}
      <AnimatePresence>
        {!isRunning && !isAlarmActive && !isEditing && (
          <motion.div
            key="presets"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto', transition: snappySpring }}
            exit={{ opacity: 0, height: 0, transition: fastExit }}
            className="flex items-center justify-center space-x-1 text-[10px] font-mono text-zinc-500 overflow-hidden"
          >
            {[5, 15, 25, 45].map((mins) => (
              <motion.button
                key={mins}
                whileTap={{ scale: 0.94 }}
                transition={snappySpring}
                onClick={() => {
                  unlockAudio();
                  setQuickPreset(mins);
                }}
                className="px-2 py-0.5 rounded border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-colors cursor-pointer"
              >
                {mins}m
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Alarm Alert Action Banner if ringing / Controls */}
      <AnimatePresence mode="wait">
        {isAlarmActive ? (
          <motion.div
            key="alarm-btn"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0, transition: snappySpring }}
            exit={{ opacity: 0, transition: fastExit }}
          >
            <button
              onClick={stopAlarm}
              className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold py-2 rounded-md transition-colors cursor-pointer shadow-lg animate-bounce"
            >
              <BellOff className="w-4 h-4" />
              <span>Stop Alarm</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="controls"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: snappySpring }}
            exit={{ opacity: 0, transition: fastExit }}
            className="flex gap-2"
          >
            {!isRunning ? (
              <motion.button
                onClick={handleStartClick}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.94 }}
                transition={snappySpring}
                className="flex-1 flex items-center justify-center space-x-1.5 bg-zinc-100 text-zinc-900 text-xs font-semibold py-1.5 rounded-md hover:bg-white transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-zinc-900" />
                <span>Start</span>
              </motion.button>
            ) : (
              <motion.button
                onClick={pauseTimer}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.94 }}
                transition={snappySpring}
                className="flex-1 flex items-center justify-center space-x-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold py-1.5 rounded-md hover:bg-amber-500/30 transition-colors cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5 fill-amber-300" />
                <span>Pause</span>
              </motion.button>
            )}

            <motion.button
              onClick={resetTimer}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              transition={snappySpring}
              className="flex items-center justify-center p-1.5 bg-zinc-900 text-zinc-400 hover:text-zinc-100 border border-[#27272a] rounded-md hover:bg-zinc-800 transition-colors cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
