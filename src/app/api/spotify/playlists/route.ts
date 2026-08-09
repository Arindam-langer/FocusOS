import { NextResponse } from "next/server";
import { getSpotifyToken } from "@/lib/spotify";

export async function GET(request: Request) {
  const accessToken = await getSpotifyToken();

  if (!accessToken) {
    return NextResponse.json({ error: "Spotify not connected" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const offset = searchParams.get("offset") || "0";

  try {
    const response = await fetch(`https://api.spotify.com/v1/me/playlists?limit=20&offset=${offset}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      let errorData: Record<string, unknown> = {};
      try {
        const text = await response.text();
        errorData = text ? JSON.parse(text) : {};
      } catch {
        errorData = {};
      }
      if (!errorData || Object.keys(errorData).length === 0) {
        errorData = { error: "Failed to fetch playlists from Spotify", status: response.status };
      }
      return NextResponse.json(errorData, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching user playlists:", error);
    return NextResponse.json({ error: "Failed to fetch playlists" }, { status: 500 });
  }
}
