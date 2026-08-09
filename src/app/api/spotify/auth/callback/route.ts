import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  const baseUrl = process.env.NEXTAUTH_URL || "http://127.0.0.1:3000";

  if (error || !code) {
    return NextResponse.redirect(`${baseUrl}/music?spotify_error=${error || "no_code"}`);
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID || process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID || "";
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET || "";
  const redirectUri = `${baseUrl}/api/spotify/auth/callback`;
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  try {
    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error("Spotify token exchange failed:", tokenData);
      return NextResponse.redirect(`${baseUrl}/music?spotify_error=token_exchange_failed`);
    }

    // Fetch the Spotify user profile for display
    const profileResponse = await fetch("https://api.spotify.com/v1/me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileResponse.json();

    const spotifySession = {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAt: Date.now() + tokenData.expires_in * 1000,
      user: {
        name: profile.display_name || profile.id,
        image: profile.images?.[0]?.url || null,
      },
    };

    const cookieStore = await cookies();
    cookieStore.set("spotify_session", JSON.stringify(spotifySession), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return NextResponse.redirect(`${baseUrl}/music`);
  } catch (err) {
    console.error("Spotify OAuth callback error:", err);
    return NextResponse.redirect(`${baseUrl}/music?spotify_error=callback_error`);
  }
}
