import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session || !session.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { state, device_id } = await request.json(); // state is "track", "context", or "off"

    const url = new URL("https://api.spotify.com/v1/me/player/repeat");
    url.searchParams.append("state", String(state));
    if (device_id) {
      url.searchParams.append("device_id", device_id);
    }

    const response = await fetch(url.toString(), {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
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
        let message = "Spotify API repeat request failed";
        if (response.status === 404) {
          message = "No active Spotify device found.";
        } else if (response.status === 403) {
          message = "Spotify Premium required or action restricted.";
        }
        errorData = { error: message, status: response.status };
      }

      return NextResponse.json(errorData, { status: response.status });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error triggering Spotify repeat:", error);
    return NextResponse.json({ error: "Failed to set repeat" }, { status: 500 });
  }
}
