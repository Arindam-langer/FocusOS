import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session || !session.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { context_uri, uris, device_id } = await request.json();

    const url = device_id
      ? `https://api.spotify.com/v1/me/player/play?device_id=${device_id}`
      : "https://api.spotify.com/v1/me/player/play";

    const bodyPayload: Record<string, unknown> = {};
    if (context_uri) bodyPayload.context_uri = context_uri;
    if (uris && uris.length > 0) bodyPayload.uris = uris;

    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(bodyPayload),
    });

    if (!response.ok && response.status !== 204) {
      let errorData: Record<string, unknown> = {};
      try {
        const text = await response.text();
        errorData = text ? JSON.parse(text) : {};
      } catch {
        errorData = {};
      }

      if (!errorData || Object.keys(errorData).length === 0 || (typeof errorData === "object" && !errorData.error && !errorData.message)) {
        let message = "Spotify API playback request failed";
        if (response.status === 404) {
          message = "No active Spotify device found. Ensure Web Player is connected or open Spotify on your device.";
        } else if (response.status === 403) {
          message = "Spotify Premium required or playback restricted.";
        } else if (response.status === 401) {
          message = "Spotify session expired. Please sign in again.";
        }
        errorData = { error: message, status: response.status };
      }

      return NextResponse.json(errorData, { status: response.status });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error triggering Spotify playback:", error);
    return NextResponse.json({ error: "Failed to play playlist" }, { status: 500 });
  }
}
