import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { neon } from "@neondatabase/serverless";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_OAUTH_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET || "",
    }),
  ],
  pages: {
    signIn: '/',
  },
  callbacks: {
    async jwt({ token, account, user }) {
      if (account && user && account.provider === "google") {
        try {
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
        } catch (error) {
          console.error("Database error during sign in:", error);
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.error = token.error as string | undefined;
      if (session.user && token.dbUserId) {
        session.user.id = token.dbUserId as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
