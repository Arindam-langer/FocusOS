import { cookies } from "next/headers";

interface SpotifySession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: {
    name: string;
    image: string | null;
  };
}

/**
 * Read the Spotify access token from the independent spotify_session cookie.
 * Auto-refreshes if expired.
 */
export async function getSpotifyToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("spotify_session")?.value;
  if (!raw) return null;

  try {
    const session: SpotifySession = JSON.parse(raw);

    // If token is still valid, return it
    if (Date.now() < session.expiresAt) {
      return session.accessToken;
    }

    // Try to refresh
    const clientId = process.env.SPOTIFY_CLIENT_ID || process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID || "";
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET || "";
    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: session.refreshToken,
      }),
    });

    const data = await response.json();
    if (!response.ok) return null;

    const refreshedSession: SpotifySession = {
      ...session,
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? session.refreshToken,
      expiresAt: Date.now() + data.expires_in * 1000,
    };

    cookieStore.set("spotify_session", JSON.stringify(refreshedSession), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return refreshedSession.accessToken;
  } catch {
    return null;
  }
}
