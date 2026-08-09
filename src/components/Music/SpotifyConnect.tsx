"use client";

import React from "react";
import { useSpotifyAuth } from "@/store/useSpotifyAuth";
import { Music, LogIn } from "lucide-react";

export function SpotifyConnect() {
  const { login } = useSpotifyAuth();

  return (
    <div className="border border-zinc-800 rounded-xl p-8 bg-zinc-950/50 flex flex-col items-center justify-center space-y-4 text-center">
      <div className="p-3 bg-emerald-500/10 rounded-full text-emerald-400">
        <Music className="w-8 h-8" />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-zinc-100">Connect Spotify</h2>
        <p className="text-xs text-zinc-400 mt-1 max-w-sm">
          Sign in to stream your Spotify playlists and control playback inside FocusOS.
        </p>
      </div>
      <button
        onClick={login}
        className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-medium px-5 py-2.5 rounded-lg text-sm transition-colors cursor-pointer"
      >
        <LogIn className="w-4 h-4" />
        <span>Sign in with Spotify</span>
      </button>
    </div>
  );
}
