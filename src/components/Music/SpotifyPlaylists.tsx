"use client";

import React from "react";
import { Music, Play } from "lucide-react";
import { useSpotifyStore } from "@/store/useSpotifyStore";
import { useSpotifyPlayer } from "@/hooks/useSpotifyPlayer";

export function SpotifyPlaylists() {
  const { playlists, playlistsTotal, playlistsOffset } = useSpotifyStore();
  const { playPlaylist, loadMorePlaylists } = useSpotifyPlayer();

  return (
    <div className="pt-4 border-t border-zinc-800/60 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400">Your Playlists</h3>
        <span className="text-[10px] text-zinc-500">{playlists.length} playlists</span>
      </div>

      {playlists.length > 0 ? (
        <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
          {playlists.map((playlist) => (
            <button
              key={playlist.id}
              onClick={() => playPlaylist(playlist.uri)}
              className="w-full flex items-center justify-between p-2 rounded-lg bg-zinc-900/40 hover:bg-zinc-800/60 border border-zinc-800/40 hover:border-zinc-700/60 transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center space-x-3 overflow-hidden">
                {playlist.images?.[0]?.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={playlist.images[0].url}
                    alt={playlist.name}
                    className="w-9 h-9 rounded object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded bg-zinc-800 flex items-center justify-center flex-shrink-0">
                    <Music className="w-4 h-4 text-zinc-500" />
                  </div>
                )}
                <div className="truncate">
                  <p className="text-xs font-medium text-zinc-200 group-hover:text-emerald-400 truncate transition-colors">
                    {playlist.name}
                  </p>
                  {playlist.tracks?.total > 0 && (
                    <p className="text-[10px] text-zinc-500">
                      {playlist.tracks.total} tracks
                    </p>
                  )}
                </div>
              </div>

              <div className="p-1.5 rounded-full bg-emerald-500/10 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
            </button>
          ))}
          
          {playlists.length < playlistsTotal && (
            <button
              onClick={() => loadMorePlaylists(playlistsOffset)}
              className="w-full p-2 mt-2 text-xs font-medium text-zinc-400 hover:text-zinc-100 bg-zinc-900/40 hover:bg-zinc-800/60 rounded-lg border border-zinc-800/40 hover:border-zinc-700/60 transition-colors cursor-pointer text-center"
            >
              Load More Playlists
            </button>
          )}
        </div>
      ) : (
        <p className="text-xs text-zinc-500 italic py-2 text-center">
          No playlists found in your account.
        </p>
      )}
    </div>
  );
}
