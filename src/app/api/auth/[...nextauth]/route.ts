import NextAuth, { NextAuthOptions } from "next-auth";
import { JWT } from "next-auth/jwt";
import SpotifyProvider from "next-auth/providers/spotify";
import GoogleProvider from "next-auth/providers/google";
import { neon } from "@neondatabase/serverless";

const SPOTIFY_SCOPES = [
  "user-read-email",
  "user-read-private",
  "user-read-playback-state",
  "user-modify-playback-state",
  "user-read-currently-playing",
  "playlist-read-private",
  "playlist-read-collaborative",
  "streaming",
].join(" ");

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_OAUTH_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET || "",
    }),
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID || process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID || "",
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET || "",
      authorization: {
        params: {
          scope: SPOTIFY_SCOPES,
        },
      },
    }),
  ],
  pages: {
    signIn: '/',
  },
  callbacks: {
    async jwt({ token, account, user }) {
      if (account && user) {
        if (account.provider === "google") {
          const sql = neon(process.env.DATABASE_URL!);
          const email = user.email || "";
          const name = user.name || "";
          const image = user.image || "";

          let dbUsers = await sql`SELECT id FROM users WHERE email = ${email}`;

          if (dbUsers.length === 0 && email) {
            dbUsers = await sql`
              INSERT INTO users (email, name, image_url) 
              VALUES (${email}, ${name}, ${image}) 
              RETURNING id
            `;
          }

          if (dbUsers.length > 0) {
            token.dbUserId = dbUsers[0].id;
          }
          token.isGlobalAuth = true;
        }

        if (account.provider === "spotify") {
          token.spotifyAccessToken = account.access_token;
          token.spotifyRefreshToken = account.refresh_token;
          token.spotifyAccessTokenExpires = (account.expires_at ?? 0) * 1000;
        }
        return token;
      }

      // Return previous token if the access token has not expired yet
      if (token.spotifyAccessTokenExpires && Date.now() < (token.spotifyAccessTokenExpires as number)) {
        return token;
      }

      // Access token has expired, try to update it
      if (token.spotifyRefreshToken) {
        return refreshAccessToken(token);
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.spotifyAccessToken as string;
      session.isGlobalAuth = !!token.isGlobalAuth;
      session.error = token.error as string | undefined;
      if (session.user && token.dbUserId) {
        session.user.id = token.dbUserId as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

async function refreshAccessToken(token: JWT) {
  try {
    const clientId = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID || "";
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
        refresh_token: token.spotifyRefreshToken as string,
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.spotifyRefreshToken, // Fall back to old refresh token
    };
  } catch (error) {
    console.error("Failed to refresh Spotify access token", error);
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
