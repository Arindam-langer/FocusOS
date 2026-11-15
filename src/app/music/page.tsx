'use client';

import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  CloudRain,
  Coffee,
  Flame,
  Activity,
} from 'lucide-react';
import { MusicEmbedWidget } from '@/components/Music/MusicEmbedWidget';
import { motion, AnimatePresence } from 'framer-motion';
import { snappySpring, fastExit } from '@/lib/motion';
// import { SpotifyWidget } from '@/components/Music/SpotifyWidget';
import {
  toggleSound,
  setSoundVolume,
  setMasterVolume,
  getActiveSounds,
  stopAllSounds,
  NoiseColor,
  AmbientSound,
  SoundId,
} from '@/utils/noise';

interface NoiseItem {
  id: NoiseColor;
  label: string;
  colorClass: string;
  activeBorder: string;
  activeBg: string;
}

const NOISE_COLORS: NoiseItem[] = [
  {
    id: 'white',
    label: 'White',
    colorClass: 'text-zinc-200',
    activeBorder: 'border-zinc-300',
    activeBg: 'bg-zinc-800/60',
  },
  {
    id: 'pink',
    label: 'Pink',
    colorClass: 'text-pink-400',
    activeBorder: 'border-pink-500/60',
    activeBg: 'bg-pink-500/10',
  },
  {
    id: 'brown',
    label: 'Brown',
    colorClass: 'text-amber-500',
    activeBorder: 'border-amber-500/60',
    activeBg: 'bg-amber-500/10',
  },
  {
    id: 'green',
    label: 'Green',
    colorClass: 'text-emerald-400',
    activeBorder: 'border-emerald-500/60',
    activeBg: 'bg-emerald-500/10',
  },
  {
    id: 'blue',
    label: 'Blue',
    colorClass: 'text-blue-400',
    activeBorder: 'border-blue-500/60',
    activeBg: 'bg-blue-500/10',
  },
  {
    id: 'violet',
    label: 'Violet',
    colorClass: 'text-purple-400',
    activeBorder: 'border-purple-500/60',
    activeBg: 'bg-purple-500/10',
  },
];

interface AmbientItem {
  id: AmbientSound;
  label: string;
  icon: React.ElementType;
  colorClass: string;
  activeBorder: string;
  activeBg: string;
}

const AMBIENT_SOUNDS: AmbientItem[] = [
  {
    id: 'rain',
    label: 'Rain',
    icon: CloudRain,
    colorClass: 'text-sky-400',
    activeBorder: 'border-sky-500/60',
    activeBg: 'bg-sky-500/10',
  },
  {
    id: 'cafe',
    label: 'Café',
    icon: Coffee,
    colorClass: 'text-amber-400',
    activeBorder: 'border-amber-500/60',
    activeBg: 'bg-amber-500/10',
  },
  {
    id: 'fireplace',
    label: 'Fireplace',
    icon: Flame,
    colorClass: 'text-orange-500',
    activeBorder: 'border-orange-500/60',
    activeBg: 'bg-orange-500/10',
  },
];

const PRESET_SOUNDSCAPES = [
  { label: 'Deep Focus', sounds: [{ id: 'green' as SoundId, vol: 0.8 }, { id: 'cafe' as SoundId, vol: 0.3 }] },
  { label: 'Cozy Café', sounds: [{ id: 'cafe' as SoundId, vol: 0.8 }, { id: 'brown' as SoundId, vol: 0.3 }] },
  { label: 'Late Night', sounds: [{ id: 'brown' as SoundId, vol: 0.8 }, { id: 'rain' as SoundId, vol: 0.4 }] },
  { label: 'Rainy Day', sounds: [{ id: 'rain' as SoundId, vol: 0.8 }, { id: 'pink' as SoundId, vol: 0.2 }] },
];

export default function MusicPage() {
  const [activeSoundsState, setActiveSoundsState] = useState<Record<string, number>>({});
  const [masterVol, setMasterVolState] = useState(0.8);

  const syncActiveState = (inheritedVol?: number, inheritedId?: SoundId) => {
    const currentActive = getActiveSounds();
    setActiveSoundsState((prev) => {
      const newState: Record<string, number> = {};
      for (const id of currentActive) {
        if (id === inheritedId && inheritedVol !== undefined) {
          newState[id] = inheritedVol;
        } else {
          newState[id] = prev[id] || 0.8;
        }
      }
      return newState;
    });
  };

  const handleToggleSound = (id: SoundId) => {
    const isAmbient = id === 'rain' || id === 'cafe' || id === 'fireplace';
    let prevVolume = 0.8;

    const currentActive = getActiveSounds();
    for (const activeId of currentActive) {
      const activeIsAmbient = activeId === 'rain' || activeId === 'cafe' || activeId === 'fireplace';
      if (activeIsAmbient === isAmbient) {
        prevVolume = activeSoundsState[activeId] || 0.8;
        break;
      }
    }

    toggleSound(id, prevVolume);
    syncActiveState(prevVolume, id);
  };

  const handlePreset = (presetSounds: { id: SoundId; vol: number }[]) => {
    stopAllSounds();
    const newState: Record<string, number> = {};
    for (const { id, vol } of presetSounds) {
      toggleSound(id, vol);
      newState[id] = vol;
    }
    setActiveSoundsState(newState);
  };

  const handleSoundVolumeChange = (id: SoundId, volume: number) => {
    setSoundVolume(id, volume);
    setActiveSoundsState((prev) => ({
      ...prev,
      [id]: volume,
    }));
  };

  const handleMasterVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setMasterVolState(val);
    setMasterVolume(val);
  };

  const isPresetActive = (presetSounds: { id: SoundId; vol: number }[]) => {
    const currentActive = getActiveSounds();
    if (currentActive.length !== presetSounds.length) return false;
    return presetSounds.every((s) => currentActive.includes(s.id));
  };

  const renderCard = (
    id: SoundId,
    label: string,
    colorClass: string,
    activeBorder: string,
    activeBg: string,
    Icon: React.ElementType
  ) => {
    const isActive = id in activeSoundsState;
    const localVol = activeSoundsState[id] || 0;

    return (
      <motion.div
        key={id}
        animate={{ scale: isActive ? 1.02 : 1 }}
        whileTap={{ scale: 0.96 }}
        transition={snappySpring}
        className={`p-4 rounded-xl border flex flex-col items-center justify-center ${isActive
          ? `${activeBorder} ${activeBg} shadow-lg`
          : 'bg-zinc-900/50 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900'
          }`}
      >
        <button
          onClick={() => handleToggleSound(id)}
          className="flex flex-col items-center justify-center space-y-2 w-full cursor-pointer focus:outline-none"
        >
          <Icon className={`w-5 h-5 ${colorClass} ${isActive ? 'animate-pulse' : ''}`} />
          <span className={`text-xs font-medium ${isActive ? 'text-zinc-100 font-semibold' : 'text-zinc-300'}`}>
            {label}
          </span>
        </button>

        <AnimatePresence>
          {isActive && (
            <motion.div
              key="volume"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto', transition: snappySpring }}
              exit={{ opacity: 0, height: 0, transition: fastExit }}
              className="w-full mt-3 pt-3 border-t border-zinc-700/50 overflow-hidden"
            >
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={localVol}
                onChange={(e) => handleSoundVolumeChange(id, parseFloat(e.target.value))}
                className="w-full h-1 rounded-lg cursor-pointer appearance-none bg-zinc-800 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-2 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-zinc-400 hover:[&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:transition-colors"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <div className="flex-1 p-8 select-none">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Audio</span>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-1">
              Music & Ambient Sounds
            </h1>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left Column: Music Embed Integration */}
          <MusicEmbedWidget />
          {/* <SpotifyWidget /> */}

          {/* Right Column: PomoNoise Ambient Soundscapes */}
          <div className="bg-[#0f0f12] border border-[#27272a] rounded-2xl p-6 space-y-6">
            {/* Top Soundscape Preset Chips */}
            <div className="flex flex-wrap gap-2">
              {PRESET_SOUNDSCAPES.map((preset) => (
                <motion.button
                  key={preset.label}
                  whileTap={{ scale: 0.94 }}
                  transition={snappySpring}
                  onClick={() => handlePreset(preset.sounds)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${isPresetActive(preset.sounds)
                    ? 'bg-zinc-100 text-zinc-900 border-zinc-100 font-semibold'
                    : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                    }`}
                >
                  {preset.label}
                </motion.button>
              ))}
            </div>

            {/* Noise Colors Section */}
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 font-semibold">
                Noise Colors
              </span>
              <div className="grid grid-cols-3 gap-3">
                {NOISE_COLORS.map((item) =>
                  renderCard(item.id, item.label, item.colorClass, item.activeBorder, item.activeBg, Activity)
                )}
              </div>
            </div>

            {/* Ambient Sounds Section */}
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 font-semibold">
                Ambient Sounds
              </span>
              <div className="grid grid-cols-3 gap-3">
                {AMBIENT_SOUNDS.map((item) =>
                  renderCard(item.id, item.label, item.colorClass, item.activeBorder, item.activeBg, item.icon)
                )}
              </div>
            </div>

            {/* Master Volume Controller */}
            <div className="pt-2 border-t border-zinc-800/60">
              <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-xl p-3 flex items-center space-x-3">
                {masterVol === 0 ? (
                  <VolumeX className="w-4 h-4 text-zinc-500" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-500" />
                )}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={masterVol}
                  onChange={handleMasterVolumeChange}
                  className="flex-1 h-1.5 rounded-lg cursor-pointer appearance-none bg-zinc-800 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-500 hover:[&::-webkit-slider-thumb]:bg-amber-400 [&::-webkit-slider-thumb]:transition-colors"
                />
                <span className="text-xs font-mono text-zinc-400 w-8 text-right">
                  {Math.round(masterVol * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
