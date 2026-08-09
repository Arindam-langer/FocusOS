"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Play, Music } from "lucide-react";
import { useSpotifyPlayer } from "@/hooks/useSpotifyPlayer";
import { useSpotifyStore } from "@/store/useSpotifyStore";

interface PlaylistTracksProps {
  playlistId: string;
  playlistName: string;
  onBack: () => void;
}

export function PlaylistTracks({ playlistId, playlistName, onBack }: PlaylistTracksProps) {
  const { playTrack } = useSpotifyPlayer();
  const { currentTrack } = useSpotifyStore();
  const [tracks, setTracks] = useState<Spotify.Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/spotify/playlists/${playlistId}/tracks`)
      .then((res) => res.json())
      .then((data) => {
        if (data.items) {
          setTracks(data.items.map((item: { track: Spotify.Track }) => item.track).filter((t: Spotify.Track) => t && t.is_playable !== false));
        }
      })
      .catch((err) => console.error("Failed to load tracks", err))
      .finally(() => setIsLoading(false));
  }, [playlistId]);

  return (
    <div className="pt-4 border-t border-zinc-800/60 space-y-3">
      <div className="flex items-center space-x-2">
        <button
          onClick={onBack}
          className="p-1 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400 hover:text-zinc-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400 truncate">
          {playlistName}
        </h3>
      </div>

      {isLoading ? (
        <div className="py-8 flex justify-center">
          <div className="w-5 h-5 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      ) : tracks.length > 0 ? (
        <div className="max-h-64 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
          {tracks.map((track) => (
            <button
              key={track.id}
              onClick={() => playTrack([track.uri])}
              className={`w-full flex items-center justify-between p-2 rounded-lg transition-all text-left group cursor-pointer ${
                currentTrack?.id === track.id
                  ? "bg-emerald-500/10 border-emerald-500/20"
                  : "bg-transparent hover:bg-zinc-900/40 border-transparent hover:border-zinc-800/40"
              } border`}
            >
              <div className="flex items-center space-x-3 overflow-hidden">
                {track.album?.images?.[0]?.url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={track.album.images[0].url}
                    alt={track.name}
                    className="w-8 h-8 rounded object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center flex-shrink-0">
                    <Music className="w-3 h-3 text-zinc-500" />
                  </div>
                )}
                <div className="truncate">
                  <p
                    className={`text-xs font-medium truncate transition-colors ${
                      currentTrack?.id === track.id ? "text-emerald-400" : "text-zinc-200 group-hover:text-emerald-400"
                    }`}
                  >
                    {track.name}
                  </p>
                  <p className="text-[10px] text-zinc-500 truncate">
                    {track.artists?.map((a: Spotify.Artist) => a.name).join(", ")}
                  </p>
                </div>
              </div>

              <div
                className={`p-1.5 rounded-full transition-opacity ${
                  currentTrack?.id === track.id
                    ? "opacity-100 text-emerald-400"
                    : "opacity-0 group-hover:opacity-100 text-zinc-400 bg-zinc-800 hover:bg-zinc-700 hover:text-zinc-100"
                }`}
              >
                <Play className="w-3 h-3 fill-current ml-0.5" />
              </div>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-xs text-zinc-500 italic py-2 text-center">
          No playable tracks found.
        </p>
      )}
    </div>
  );
}
