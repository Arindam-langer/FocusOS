'use client';

import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Activity, Play, Pause, X } from 'lucide-react';
import {
  subscribeToNoise,
  getActiveSounds,
  getSoundVolume,
  setSoundVolume,
  toggleSound,
  getMasterVolume,
  setMasterVolume,
  getIsMasterPaused,
  toggleMasterPause,
  SoundId
} from '@/utils/noise';

export function AmbientWidget() {
  const [activeSounds, setActiveSounds] = useState<SoundId[]>([]);
  const [masterVol, setMasterVol] = useState<number>(0.5);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [volumes, setVolumes] = useState<Record<SoundId, number>>({} as Record<SoundId, number>);

  useEffect(() => {
    const updateState = () => {
      const current = getActiveSounds();
      setActiveSounds(current);
      setMasterVol(getMasterVolume());
      setIsPaused(getIsMasterPaused());
      
      const newVols: Record<string, number> = {};
      for (const id of current) {
        newVols[id] = getSoundVolume(id);
      }
      setVolumes(newVols);
    };
    
    // Initial load
    updateState();
    
    // Subscribe to changes
    const unsubscribe = subscribeToNoise(updateState);
    return () => {
      unsubscribe();
    };
  }, []);

  if (activeSounds.length === 0) {
    return (
      <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-4 space-y-4 hover:border-zinc-700 transition-colors group">
        <div className="flex items-center justify-between text-zinc-100">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-zinc-500" />
            <span className="text-sm font-medium">Ambient Mix</span>
          </div>
          <button 
            onClick={() => {
              toggleSound('white', 0.5);
              toggleSound('rain', 0.5);
            }}
            className="text-zinc-500 hover:text-amber-400 transition-colors p-1 rounded-md hover:bg-zinc-800/50"
            title="Start Default Mix (White Noise + Rain)"
          >
            <Play className="w-4 h-4 fill-current" />
          </button>
        </div>
        <p className="text-xs text-zinc-500 pb-1">Click play to start default White Noise & Rain mix.</p>
      </div>
    );
  }

  const getLabel = (id: SoundId) => {
    switch(id) {
      case 'white': return 'White Noise';
      case 'pink': return 'Pink Noise';
      case 'brown': return 'Brown Noise';
      case 'green': return 'Green Noise';
      case 'blue': return 'Blue Noise';
      case 'violet': return 'Violet Noise';
      case 'rain': return 'Rainfall';
      case 'cafe': return 'Cozy Café';
      case 'fireplace': return 'Fireplace';
      default: return id;
    }
  };

  const handleVolumeChange = (id: SoundId, val: number) => {
    setSoundVolume(id, val);
    // State is updated automatically via the pub/sub listener!
  };

  return (
    <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-4 space-y-4 hover:border-zinc-700 transition-colors group">
      <div className="flex items-center justify-between text-zinc-100">
        <div className="flex items-center space-x-2">
          <Activity className={`w-4 h-4 text-emerald-400 ${!isPaused ? 'animate-pulse' : 'opacity-50'}`} />
          <span className="text-sm font-medium">Ambient Mix</span>
        </div>
        <button 
          onClick={() => toggleMasterPause()}
          className="text-zinc-500 hover:text-amber-400 transition-colors p-1 rounded-md hover:bg-zinc-800/50"
          title={isPaused ? "Play" : "Pause"}
        >
          {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
        </button>
      </div>

      <div className="space-y-4 mt-2">
        {activeSounds.map(id => (
          <div key={id} className="flex flex-col space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-400 font-medium">{getLabel(id)}</span>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => {
                    const currentVol = getSoundVolume(id);
                    if (currentVol > 0) {
                      setSoundVolume(id, 0); // Mute
                    } else {
                      setSoundVolume(id, 0.5); // Unmute to default 0.5
                    }
                  }} 
                  className="text-zinc-600 hover:text-zinc-300"
                  title={getSoundVolume(id) > 0 ? "Pause Sound" : "Play Sound"}
                >
                  {getSoundVolume(id) > 0 ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
                <button 
                  onClick={() => toggleSound(id)} 
                  className="text-zinc-600 hover:text-zinc-300"
                  title="Remove Sound"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="flex items-center w-full">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volumes[id] || 0}
                onChange={(e) => handleVolumeChange(id, parseFloat(e.target.value))}
                className="w-full h-1 rounded-lg cursor-pointer appearance-none bg-zinc-800 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-2 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-zinc-400 hover:[&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:transition-colors"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-3 border-t border-zinc-800 flex items-center space-x-3">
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
          onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
          className="flex-1 h-1.5 rounded-lg cursor-pointer appearance-none bg-zinc-800 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-500 hover:[&::-webkit-slider-thumb]:bg-amber-400 [&::-webkit-slider-thumb]:transition-colors"
        />
      </div>
    </div>
  );
}
