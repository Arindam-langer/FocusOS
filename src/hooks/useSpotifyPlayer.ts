"use client";

import { useEffect } from "react";
import { useSpotifyAuth } from "@/store/useSpotifyAuth";
import { useSpotifyStore } from "@/store/useSpotifyStore";

export function useSpotifyPlayer() {
  const { isAuthenticated, accessToken } = useSpotifyAuth();
  const {
    player,
    setPlayer,
    setDeviceId,
    setIsPlaying,
    setCurrentTrack,
    setVolume,
    setIsReady,
    setPlaylists,
    setDurationMs,
    setProgressMs,
  } = useSpotifyStore();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    // Fetch user playlists initially
    fetch("/api/spotify/playlists?offset=0")
      .then((res) => res.json())
      .then((data) => {
        if (data.items) {
          setPlaylists(data.items, data.total, 0);
        }
      })
      .catch((err) => console.error("Failed to load playlists", err));

    const initPlayer = () => {
      if (!window.Spotify || player) return;

      const newPlayer = new window.Spotify.Player({
        name: "FocusOS Web Player",
        getOAuthToken: (cb: (token: string) => void) => {
          // Always fetch the latest token from our session endpoint
          fetch("/api/spotify/auth/session")
            .then((res) => res.json())
            .then((data) => {
              if (data.authenticated && data.accessToken) {
                cb(data.accessToken);
              }
            })
            .catch(() => cb(accessToken));
        },
        volume: 0.5,
      });

      newPlayer.addListener("ready", ({ device_id }: { device_id: string }) => {
        setDeviceId(device_id);
        setIsReady(true);
      });

      newPlayer.addListener("not_ready", () => {
        setIsReady(false);
      });

      newPlayer.addListener("player_state_changed", (state: Spotify.PlaybackState | null) => {
        if (!state) return;
        setIsPlaying(!state.paused);
        setCurrentTrack(state.track_window.current_track);
        setDurationMs(state.duration);
        setProgressMs(state.position);
      });

      newPlayer.addListener("account_error", ({ message }: { message: string }) => {
        console.error("Spotify Account Error (Premium Required):", message);
      });

      newPlayer.addListener("authentication_error", ({ message }: { message: string }) => {
        console.error("Spotify Auth Error:", message);
      });

      newPlayer.connect();
      setPlayer(newPlayer);
    };

    if (window.Spotify) {
      initPlayer();
    } else {
      window.onSpotifyWebPlaybackSDKReady = initPlayer;

      if (!document.getElementById("spotify-sdk")) {
        const script = document.createElement("script");
        script.id = "spotify-sdk";
        script.src = "https://sdk.scdn.co/spotify-player.js";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      if (player) {
        player.disconnect();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, accessToken]);

  const togglePlay = async () => {
    if (!player) return;
    await player.togglePlay();
  };

  const nextTrack = async () => {
    if (!player) return;
    await player.nextTrack();
  };

  const previousTrack = async () => {
    if (!player) return;
    await player.previousTrack();
  };

  const changeVolume = async (volume: number) => {
    if (!player) return;
    await player.setVolume(volume);
    setVolume(volume);
  };

  const playPlaylist = async (contextUri: string) => {
    try {
      const activeDeviceId = useSpotifyStore.getState().deviceId;
      const res = await fetch("/api/spotify/play", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context_uri: contextUri, device_id: activeDeviceId }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const message = errData.error?.message || errData.error || errData.message || "Unknown Spotify error";
        console.error("Spotify API Error (Playlist):", message, errData);
      }
    } catch (err) {
      console.error("Failed to trigger playlist playback", err);
    }
  };

  const playTrack = async (uris: string[]) => {
    try {
      const activeDeviceId = useSpotifyStore.getState().deviceId;
      const res = await fetch("/api/spotify/play", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uris, device_id: activeDeviceId }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const message = errData.error?.message || errData.error || errData.message || "Unknown Spotify error";
        console.error("Spotify API Error (Track):", message, errData);
      }
    } catch (err) {
      console.error("Failed to trigger track playback", err);
    }
  };

  const loadMorePlaylists = async (currentOffset: number) => {
    try {
      const nextOffset = currentOffset + 20;
      const res = await fetch(`/api/spotify/playlists?offset=${nextOffset}`);
      const data = await res.json().catch(() => ({}));
      if (data.items) {
        setPlaylists(data.items, data.total, nextOffset);
      }
    } catch (err) {
      console.error("Failed to load more playlists", err);
    }
  };

  const seek = async (positionMs: number) => {
    if (!player) return;
    await player.seek(positionMs);
  };

  return {
    togglePlay,
    nextTrack,
    previousTrack,
    changeVolume,
    playPlaylist,
    playTrack,
    loadMorePlaylists,
    seek,
  };
}
