import { NextResponse } from "next/server";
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

async function refreshSpotifyToken(session: SpotifySession): Promise<SpotifySession | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID || process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID || "";
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET || "";
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  try {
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

    return {
      ...session,
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? session.refreshToken,
      expiresAt: Date.now() + data.expires_in * 1000,
    };
  } catch {
    return null;
  }
}

// GET: Read Spotify session (for client components)
export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get("spotify_session")?.value;

  if (!raw) {
    return NextResponse.json({ authenticated: false });
  }

  try {
    let session: SpotifySession = JSON.parse(raw);

    // Auto-refresh if expired
    if (Date.now() >= session.expiresAt) {
      const refreshed = await refreshSpotifyToken(session);
      if (!refreshed) {
        // Token refresh failed, clear cookie
        cookieStore.delete("spotify_session");
        return NextResponse.json({ authenticated: false });
      }
      session = refreshed;
      cookieStore.set("spotify_session", JSON.stringify(session), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return NextResponse.json({
      authenticated: true,
      accessToken: session.accessToken,
      user: session.user,
    });
  } catch {
    return NextResponse.json({ authenticated: false });
  }
}

// DELETE: Log out of Spotify only (does not touch NextAuth/Google)
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("spotify_session");
  return NextResponse.json({ success: true });
}
