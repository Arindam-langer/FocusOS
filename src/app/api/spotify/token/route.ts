import { NextResponse } from "next/server";
import { getSpotifyToken } from "@/lib/spotify";

export async function GET() {
  const accessToken = await getSpotifyToken();

  if (!accessToken) {
    return NextResponse.json({ error: "Spotify not connected" }, { status: 401 });
  }

  return NextResponse.json({ accessToken });
}
