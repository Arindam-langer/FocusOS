import { create } from "zustand";

export interface SpotifyPlaylist {
  id: string;
  name: string;
  uri: string;
  images: { url: string }[];
  tracks: { total: number };
}

interface SpotifyState {
  player: Spotify.Player | null;
  deviceId: string | null;
  isPlaying: boolean;
  currentTrack: Spotify.Track | null;
  volume: number;
  isReady: boolean;
  progressMs: number;
  durationMs: number;
  playlists: SpotifyPlaylist[];
  playlistsTotal: number;
  playlistsOffset: number;
  setPlayer: (player: Spotify.Player | null) => void;
  setDeviceId: (deviceId: string | null) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentTrack: (track: Spotify.Track | null) => void;
  setVolume: (volume: number) => void;
  setIsReady: (isReady: boolean) => void;
  setProgressMs: (progressMs: number) => void;
  setDurationMs: (durationMs: number) => void;
  setPlaylists: (playlists: SpotifyPlaylist[], total?: number, offset?: number) => void;
}

export const useSpotifyStore = create<SpotifyState>((set) => ({
  player: null,
  deviceId: null,
  isPlaying: false,
  currentTrack: null,
  volume: 0.5,
  isReady: false,
  progressMs: 0,
  durationMs: 0,
  playlists: [],
  playlistsTotal: 0,
  playlistsOffset: 0,
  setPlayer: (player) => set({ player }),
  setDeviceId: (deviceId) => set({ deviceId }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTrack: (currentTrack) => set({ currentTrack }),
  setVolume: (volume) => set({ volume }),
  setIsReady: (isReady) => set({ isReady }),
  setProgressMs: (progressMs) => set({ progressMs }),
  setDurationMs: (durationMs) => set({ durationMs }),
  setPlaylists: (newPlaylists, total, offset) => set((state) => ({
    playlists: offset && offset > 0 ? [...state.playlists, ...newPlaylists] : newPlaylists,
    playlistsTotal: total ?? state.playlistsTotal,
    playlistsOffset: offset ?? state.playlistsOffset,
  })),
}));
