"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { SpotifyConnect } from "./SpotifyConnect";
import { SpotifyPlayerControls } from "./SpotifyPlayerControls";
import { SpotifyPlaylists } from "./SpotifyPlaylists";

export function SpotifyWidget() {
  const { status } = useSession();

  if (status === "loading") {
    return (
      <div className="border border-zinc-800 rounded-xl p-6 bg-zinc-950/50 text-center">
        <p className="text-zinc-500 text-sm">Checking authentication...</p>
      </div>
    );
  }

  if (status !== "authenticated") {
    return <SpotifyConnect />;
  }

  return (
    <div className="border border-zinc-800 rounded-xl p-6 bg-zinc-950/50 space-y-6">
      <SpotifyPlayerControls />
      <SpotifyPlaylists />
    </div>
  );
}
