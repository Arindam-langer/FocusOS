"use client";

import React, { useEffect } from "react";
import { useSpotifyAuth } from "@/store/useSpotifyAuth";
import { SpotifyConnect } from "./SpotifyConnect";
import { SpotifyPlayerControls } from "./SpotifyPlayerControls";
import { SpotifyPlaylists } from "./SpotifyPlaylists";

export function SpotifyWidget() {
  const { isAuthenticated, isLoading, fetchSession } = useSpotifyAuth();

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  if (isLoading) {
    return (
      <div className="border border-zinc-800 rounded-xl p-6 bg-zinc-950/50 text-center">
        <p className="text-zinc-500 text-sm">Checking authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <SpotifyConnect />;
  }

  return (
    <div className="border border-zinc-800 rounded-xl p-6 bg-zinc-950/50 space-y-6">
      <SpotifyPlayerControls />
      <SpotifyPlaylists />
    </div>
  );
}
