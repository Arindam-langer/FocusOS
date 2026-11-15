"use client";

import React from "react";
import { useSpotifyAuth } from "@/store/useSpotifyAuth";
import { Play, Pause, SkipBack, SkipForward, Volume2, LogOut } from "lucide-react";
import { useSpotifyStore } from "@/store/useSpotifyStore";
import { useSpotifyPlayer } from "@/hooks/useSpotifyPlayer";
import { motion, AnimatePresence } from "framer-motion";
import { snappySpring, fastExit } from "@/lib/motion";

export function SpotifyPlayerControls() {
  const { user, logout } = useSpotifyAuth();
  const { isPlaying, currentTrack, volume, isReady, progressMs, durationMs } = useSpotifyStore();
  const { togglePlay, nextTrack, previousTrack, changeVolume, seek } = useSpotifyPlayer();

  const [localProgress, setLocalProgress] = React.useState(progressMs);
  const [isDragging, setIsDragging] = React.useState(false);

  React.useEffect(() => {
    if (!isDragging) {
      setTimeout(() => setLocalProgress(progressMs), 0);
    }
  }, [progressMs, isDragging]);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !isDragging) {
      interval = setInterval(() => {
        setLocalProgress((prev) => Math.min(prev + 1000, durationMs));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isDragging, durationMs]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalProgress(Number(e.target.value));
  };

  const handleSeekCommit = async () => {
    setIsDragging(false);
    await seek(localProgress);
  };

  return (
    <div className="space-y-6">
      {/* Account Info Header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800/60">
        <div className="flex items-center space-x-3">
          {user?.image ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={user.image}
              alt="Spotify Avatar"
              className="w-8 h-8 rounded-full border border-zinc-700"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">
              {user?.name?.[0] ?? "S"}
            </div>
          )}
          <div>
            <p className="text-xs font-medium text-zinc-200">{user?.name}</p>
            <p className="text-[10px] text-emerald-400 font-mono">Spotify Premium Connected</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          title="Disconnect Spotify"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {/* Now Playing section */}
      <div className="flex flex-col items-center text-center space-y-3">
        <AnimatePresence mode="wait">
          {currentTrack ? (
            <motion.div
              key={currentTrack.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.2 } }}
              exit={{ opacity: 0, transition: fastExit }}
              className="flex flex-col items-center text-center space-y-3"
            >
              {currentTrack.album.images[0]?.url && (
                <motion.img
                  src={currentTrack.album.images[0].url}
                  alt={currentTrack.name}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1, transition: snappySpring }}
                  className="w-24 h-24 rounded-lg shadow-md border border-zinc-800 object-cover"
                />
              )}
              <div>
                <p className="text-sm font-semibold text-zinc-100 line-clamp-1">
                  {currentTrack.name}
                </p>
                <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">
                  {currentTrack.artists.map((a: Spotify.Artist) => a.name).join(", ")}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.2 } }}
              exit={{ opacity: 0, transition: fastExit }}
              className="py-2"
            >
              <p className="text-xs text-zinc-400">
                {isReady
                  ? "Select a playlist below to start streaming"
                  : "Initializing Spotify Player..."}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress Bar (Dragger) */}
      {currentTrack && (
        <div className="flex items-center space-x-3 text-[10px] font-mono text-zinc-500">
          <span>{formatTime(localProgress)}</span>
          <input
            type="range"
            min="0"
            max={durationMs}
            value={localProgress}
            onChange={handleSeekChange}
            onMouseDown={() => setIsDragging(true)}
            onMouseUp={handleSeekCommit}
            onTouchStart={() => setIsDragging(true)}
            onTouchEnd={handleSeekCommit}
            className="flex-1 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
          <span>{formatTime(durationMs)}</span>
        </div>
      )}

      {/* Player Controls */}
      <div className="flex items-center justify-center space-x-5">
        <motion.button
          onClick={previousTrack}
          disabled={!isReady}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={snappySpring}
          className="p-2 text-zinc-400 hover:text-zinc-100 disabled:opacity-30 cursor-pointer"
        >
          <SkipBack className="w-5 h-5" />
        </motion.button>

        <motion.button
          onClick={togglePlay}
          disabled={!isReady}
          whileTap={{ scale: 0.92 }}
          transition={snappySpring}
          className="p-3 bg-zinc-100 text-zinc-950 hover:bg-zinc-200 disabled:opacity-30 rounded-full cursor-pointer"
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </motion.button>

        <motion.button
          onClick={nextTrack}
          disabled={!isReady}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={snappySpring}
          className="p-2 text-zinc-400 hover:text-zinc-100 disabled:opacity-30 cursor-pointer"
        >
          <SkipForward className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Volume Slider */}
      <div className="flex items-center space-x-3 max-w-xs mx-auto pt-1">
        <Volume2 className="w-4 h-4 text-zinc-500" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => changeVolume(parseFloat(e.target.value))}
          className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
        />
      </div>
    </div>
  );
}
