import React from 'react';
import { SpotifyWidget } from '@/components/Music/SpotifyWidget';

export default function MusicPage() {
  return (
    <div className="flex-1 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header>
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Audio</span>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-2">Music & Ambient Sounds</h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spotify Web Playback Integration */}
          <SpotifyWidget />

          {/* Ambient Noise Placeholder Section */}
          <div className="border border-zinc-800 rounded-xl p-6 bg-zinc-950/50 space-y-4">
            <h2 className="text-lg font-semibold text-zinc-100">Ambient Soundscapes</h2>
            <p className="text-xs text-zinc-400">
              Combine background noise generators like rain, cafe, and fireplace with your Spotify tracks for maximal focus.
            </p>
            <div className="border border-dashed border-zinc-800 rounded-lg p-8 text-center text-xs text-zinc-500">
              Ambient sound mixer module coming next
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
