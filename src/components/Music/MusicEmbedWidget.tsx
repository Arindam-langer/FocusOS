"use client";

import React, { useState } from "react";
import { Music, PlayCircle } from "lucide-react";

export function MusicEmbedWidget() {
  const [activeTab, setActiveTab] = useState<'spotify' | 'youtube'>('spotify');
  
  // Default to requested Spotify album
  const [spotifyType, setSpotifyType] = useState("album");
  const [spotifyId, setSpotifyId] = useState("3Esn6LoXuWtLZNYq8FCzr0");
  const [spotifyUrl, setSpotifyUrl] = useState("");

  // Default to requested YouTube Music Playlist
  const [youtubeType, setYoutubeType] = useState<"video" | "playlist">("playlist");
  const [youtubeId, setYoutubeId] = useState("OLAK5uy_lA0kWh6Mkkj3mZhzV0vJ429vsjwmBzF_Y");
  const [youtubeUrl, setYoutubeUrl] = useState("");

  const handleUpdateSpotify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spotifyUrl) return;

    let id = spotifyUrl;
    if (spotifyUrl.includes("spotify.com")) {
      const match = spotifyUrl.match(/(playlist|album|track|artist|show|episode)\/([a-zA-Z0-9]+)/);
      if (match && match[1] && match[2]) {
        setSpotifyType(match[1]);
        id = match[2];
      }
    }
    setSpotifyId(id);
    setSpotifyUrl("");
  };

  const handleUpdateYoutube = (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl) return;

    let id = youtubeUrl;
    let type: "video" | "playlist" = "video";

    // Handle playlist
    if (youtubeUrl.includes("list=")) {
      const match = youtubeUrl.match(/list=([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        id = match[1];
        type = "playlist";
      }
    } else {
      // Handle youtu.be or youtube.com formats
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = youtubeUrl.match(regExp);
      if (match && match[2].length === 11) {
        id = match[2];
      }
    }
    
    setYoutubeType(type);
    setYoutubeId(id);
    setYoutubeUrl("");
  };

  return (
    <div className="border border-zinc-800 rounded-2xl p-6 bg-[#0f0f12] space-y-5">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center space-x-2 text-zinc-100">
          {activeTab === 'spotify' ? (
            <Music className="w-5 h-5 text-green-500" />
          ) : (
            <PlayCircle className="w-5 h-5 text-red-500" />
          )}
          <div className="flex items-baseline space-x-2">
            <h2 className="font-bold tracking-tight text-lg">Music Player</h2>
            <a href="/blog/spotify-integration" className="text-[10px] text-zinc-500 hover:text-zinc-300 underline underline-offset-2 transition-colors" title="Read about why Spotify doesn't allow full integration and why we built this widget instead.">
              Why not a full Spotify login?
            </a>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('spotify')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              activeTab === 'spotify' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Spotify
          </button>
          <button
            onClick={() => setActiveTab('youtube')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              activeTab === 'youtube' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            YouTube
          </button>
        </div>
      </div>

      {/* Spotify Player */}
      <div className={activeTab === 'spotify' ? 'block space-y-5' : 'hidden'}>
        <div style={{ borderRadius: '12px', overflow: 'hidden' }}>
          <iframe
            src={`https://open.spotify.com/embed/${spotifyType}/${spotifyId}?utm_source=generator&theme=0`}
            width="100%"
            height="352"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            style={{ border: 'none' }}
          ></iframe>
        </div>
        <form onSubmit={handleUpdateSpotify} className="flex space-x-2 pt-2 border-t border-zinc-800/60">
          <input
            type="text"
            placeholder="Paste Spotify URL (Playlist, Album, Track)..."
            value={spotifyUrl}
            onChange={(e) => setSpotifyUrl(e.target.value)}
            className="flex-1 bg-zinc-900/80 border border-zinc-800/80 rounded-xl px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-green-500/50 transition-colors"
          />
          <button
            type="submit"
            className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer"
          >
            Load
          </button>
        </form>
      </div>

      {/* YouTube Player */}
      <div className={activeTab === 'youtube' ? 'block space-y-5' : 'hidden'}>
        <div style={{ borderRadius: '12px', overflow: 'hidden' }}>
          <iframe 
            width="100%" 
            height="352" 
            src={youtubeType === "playlist" ? `https://www.youtube.com/embed/videoseries?list=${youtubeId}&autoplay=0&mute=0` : `https://www.youtube.com/embed/${youtubeId}?autoplay=0&mute=0`} 
            title="YouTube video player" 
            frameBorder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            referrerPolicy="strict-origin-when-cross-origin" 
            allowFullScreen
          ></iframe>
        </div>
        <form onSubmit={handleUpdateYoutube} className="flex space-x-2 pt-2 border-t border-zinc-800/60">
          <input
            type="text"
            placeholder="Paste YouTube Video URL..."
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            className="flex-1 bg-zinc-900/80 border border-zinc-800/80 rounded-xl px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-red-500/50 transition-colors"
          />
          <button
            type="submit"
            className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer"
          >
            Load
          </button>
        </form>
      </div>
    </div>
  );
}
