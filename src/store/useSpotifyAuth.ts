import { create } from "zustand";

interface SpotifyUser {
  name: string;
  image: string | null;
}

interface SpotifyAuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;
  user: SpotifyUser | null;
  error: string | null;

  fetchSession: () => Promise<void>;
  login: () => void;
  logout: () => Promise<void>;
}

export const useSpotifyAuth = create<SpotifyAuthState>()((set) => ({
  isAuthenticated: false,
  isLoading: true,
  accessToken: null,
  user: null,
  error: null,

  fetchSession: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/spotify/auth/session");
      const data = await res.json();
      if (data.authenticated) {
        set({
          isAuthenticated: true,
          accessToken: data.accessToken,
          user: data.user,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isAuthenticated: false,
          accessToken: null,
          user: null,
          isLoading: false,
        });
      }
    } catch {
      set({ isAuthenticated: false, isLoading: false });
    }
  },

  login: () => {
    // Redirect to our standalone Spotify OAuth route
    window.location.href = "/api/spotify/auth";
  },

  logout: async () => {
    try {
      await fetch("/api/spotify/auth/session", { method: "DELETE" });
    } catch {
      // Ignore errors during logout
    }
    set({
      isAuthenticated: false,
      accessToken: null,
      user: null,
      error: null,
    });
  },
}));
