'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, RotateCcw, Flame, BellOff, Volume2, VolumeX } from 'lucide-react';
import { TimerMode, useTimerStore } from '@/store/useTimerStore';
import { useCoreStore } from '@/store/useCoreStore';
import { unlockAudio } from '@/utils/sound';
import { formatTime, parseTimeInput } from '@/utils/timer';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeVariants, snappySpring, fastExit } from '@/lib/motion';

export default function TimerPage() {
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

  const { isZenMode } = useCoreStore();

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
    <AnimatePresence mode="wait" initial={false}>
      {isZenMode ? (
        <motion.div
          key="zen"
          variants={fadeVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="flex-1 flex flex-col items-center justify-center p-8 bg-[#050507] h-full w-full select-none"
        >
          <div className="text-center space-y-8 max-w-xl w-full">
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              {mode === 'work' ? 'Focus Work' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
            </span>

            <AnimatePresence mode="wait" initial={false}>
              {isEditing ? (
                <motion.div
                  key="zen-editing"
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
                    className="text-8xl md:text-9xl font-extralight tracking-tighter text-emerald-400 font-mono tabular-nums bg-transparent border-b-2 border-emerald-500 text-center w-full focus:outline-none"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="zen-display"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: snappySpring }}
                  exit={{ opacity: 0, transition: fastExit }}
                >
                  <button
                    onClick={handleStartEditing}
                    className="text-8xl md:text-9xl font-extralight tracking-tighter text-zinc-100 font-mono tabular-nums block mx-auto hover:text-emerald-400 transition-colors cursor-pointer"
                    title="Click digits to set time"
                  >
                    {formatTime(timeLeft)}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="w-full h-1.5 bg-zinc-800/80 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  isAlarmActive ? 'bg-red-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <AnimatePresence mode="wait">
              {isAlarmActive ? (
                <motion.div
                  key="zen-alarm"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0, transition: snappySpring }}
                  exit={{ opacity: 0, transition: fastExit }}
                  className="flex items-center justify-center space-x-4 pt-4"
                >
                  <button
                    onClick={stopAlarm}
                    className="flex items-center space-x-2 bg-red-600 hover:bg-red-500 text-white px-8 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer shadow-xl animate-bounce"
                  >
                    <BellOff className="w-4 h-4" />
                    <span>Stop Alarm</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="zen-controls"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0, transition: snappySpring }}
                  exit={{ opacity: 0, transition: fastExit }}
                  className="flex items-center justify-center space-x-4 pt-4"
                >
                  {!isRunning ? (
                    <motion.button
                      onClick={handleStartClick}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.94 }}
                      transition={snappySpring}
                      className="flex items-center space-x-2 bg-zinc-100 text-zinc-900 px-8 py-3 rounded-xl text-sm font-semibold hover:bg-white transition-colors cursor-pointer shadow-xl"
                    >
                      <Play className="w-4 h-4 fill-zinc-900" />
                      <span>Start</span>
                    </motion.button>
                  ) : (
                    <motion.button
                      onClick={pauseTimer}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.94 }}
                      transition={snappySpring}
                      className="flex items-center space-x-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-8 py-3 rounded-xl text-sm font-semibold hover:bg-amber-500/30 transition-colors cursor-pointer"
                    >
                      <Pause className="w-4 h-4 fill-amber-300" />
                      <span>Pause</span>
                    </motion.button>
                  )}

                  <motion.button
                    onClick={resetTimer}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.92 }}
                    transition={snappySpring}
                    className="p-3 bg-zinc-900 text-zinc-400 hover:text-zinc-100 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
                    title="Reset Timer"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="normal"
          variants={fadeVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="flex-1 p-8 select-none"
        >
          <div className="max-w-3xl mx-auto space-y-8">
            <header className="flex items-center justify-between">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Focus Mode</span>
                <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-1">Pomodoro Timer</h1>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    unlockAudio();
                    toggleSound();
                  }}
                  className="flex items-center space-x-1.5 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                  title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
                  <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
                </button>
              </div>
            </header>

            {/* Main Focus Display Card */}
            <div
              className={`bg-[#0f0f12] border rounded-2xl p-10 flex flex-col items-center justify-center space-y-8 relative overflow-hidden transition-all duration-300 ${
                isAlarmActive
                  ? 'border-red-500/80 bg-red-950/10'
                  : isRunning
                  ? 'border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.06)]'
                  : 'border-[#27272a]'
              }`}
            >
              {/* Top Mode Tabs */}
              <div className="flex items-center space-x-2 bg-zinc-900/90 p-1.5 rounded-xl text-xs font-mono border border-zinc-800">
                {[
                  { key: 'work', label: 'Focus Work' },
                  { key: 'shortBreak', label: 'Short Break' },
                  { key: 'longBreak', label: 'Long Break' },
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => {
                      unlockAudio();
                      setMode(item.key as TimerMode);
                    }}
                    className={`relative px-4 py-1.5 rounded-lg cursor-pointer ${
                      mode === item.key
                        ? 'text-zinc-900 font-semibold'
                        : 'text-zinc-400 hover:text-zinc-200 transition-colors'
                    }`}
                  >
                    {mode === item.key && (
                      <motion.div
                        layoutId="timer-mode-pill"
                        className="absolute inset-0 bg-zinc-100 rounded-lg"
                        transition={snappySpring}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Large Countdown (Click digits to set time directly) */}
              <div className="text-center space-y-2">
                <AnimatePresence mode="wait" initial={false}>
                  {isEditing ? (
                    <motion.div
                      key="editing"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0, transition: snappySpring }}
                      exit={{ opacity: 0, y: -4, transition: fastExit }}
                      className="flex flex-col items-center space-y-2"
                    >
                      <input
                        ref={inputRef}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={handleSaveEdit}
                        onKeyDown={handleInputKeyDown}
                        className="text-7xl md:text-8xl font-extralight tracking-tighter text-emerald-400 font-mono tabular-nums bg-transparent border-b-2 border-emerald-500 text-center max-w-xs focus:outline-none"
                        placeholder="00:01 or 25"
                      />
                      <span className="text-[10px] font-mono text-zinc-500">
                        Type 00:01 for 1 second, or 5 for 5 minutes
                      </span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="display"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: snappySpring }}
                      exit={{ opacity: 0, transition: fastExit }}
                    >
                      <button
                        onClick={handleStartEditing}
                        disabled={isRunning}
                        className={`text-7xl md:text-8xl font-extralight tracking-tighter text-zinc-100 font-mono tabular-nums py-2 block mx-auto transition-colors cursor-pointer ${
                          !isRunning ? 'hover:text-emerald-400' : ''
                        }`}
                        title={!isRunning ? 'Click numbers to set time' : 'Timer running'}
                      >
                        {formatTime(timeLeft)}
                      </button>
                      {!isRunning && !isAlarmActive && (
                        <p className="text-[11px] font-mono text-zinc-500">Click digits to edit time</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Quick Duration Presets */}
              <AnimatePresence>
                {!isRunning && !isAlarmActive && !isEditing && (
                  <motion.div
                    key="presets"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto', transition: snappySpring }}
                    exit={{ opacity: 0, height: 0, transition: fastExit }}
                    className="flex items-center space-x-2 text-xs font-mono text-zinc-400 overflow-hidden"
                  >
                    {[5, 10, 15, 25, 45, 60].map((mins) => (
                      <motion.button
                        key={mins}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.94 }}
                        transition={snappySpring}
                        onClick={() => {
                          unlockAudio();
                          setQuickPreset(mins);
                        }}
                        className="px-3 py-1 rounded-lg border bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 cursor-pointer"
                      >
                        {mins}m
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Progress Track */}
              <div className="w-full max-w-md h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    isAlarmActive ? 'bg-red-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Action Controls */}
              <AnimatePresence mode="wait">
                {isAlarmActive ? (
                  <motion.div
                    key="alarm"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0, transition: snappySpring }}
                    exit={{ opacity: 0, transition: fastExit }}
                    className="flex items-center space-x-4 pt-4"
                  >
                    <button
                      onClick={stopAlarm}
                      className="flex items-center space-x-2 bg-red-600 hover:bg-red-500 text-white px-8 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer shadow-lg animate-bounce"
                    >
                      <BellOff className="w-4 h-4" />
                      <span>Stop Alarm</span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="controls"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0, transition: snappySpring }}
                    exit={{ opacity: 0, transition: fastExit }}
                    className="flex items-center space-x-4 pt-2"
                  >
                    {!isRunning ? (
                      <motion.button
                        onClick={handleStartClick}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.94 }}
                        transition={snappySpring}
                        className="flex items-center space-x-2 bg-zinc-100 text-zinc-900 px-8 py-3 rounded-xl text-sm font-semibold hover:bg-white transition-colors cursor-pointer shadow-lg"
                      >
                        <Play className="w-4 h-4 fill-zinc-900" />
                        <span>Start Session</span>
                      </motion.button>
                    ) : (
                      <motion.button
                        onClick={pauseTimer}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.94 }}
                        transition={snappySpring}
                        className="flex items-center space-x-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-8 py-3 rounded-xl text-sm font-semibold hover:bg-amber-500/30 transition-colors cursor-pointer"
                      >
                        <Pause className="w-4 h-4 fill-amber-300" />
                        <span>Pause</span>
                      </motion.button>
                    )}

                    <motion.button
                      onClick={resetTimer}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.92 }}
                      transition={snappySpring}
                      className="p-3 bg-zinc-900 text-zinc-400 hover:text-zinc-100 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors cursor-pointer"
                      title="Reset Timer"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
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
        </motion.div>
      )}
    </AnimatePresence>
  );
}
