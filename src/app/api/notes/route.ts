import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { neon } from "@neondatabase/serverless";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = neon(process.env.DATABASE_URL!);
    const notes = await sql`
      SELECT id, title, updated_at
      FROM notes
      WHERE user_id = ${session.user.id}
      ORDER BY updated_at DESC
    `;
    return NextResponse.json(notes);
  } catch (error) {
    console.error("Failed to fetch notes:", error);
    return NextResponse.json({ error: "Failed to fetch notes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = body.title?.trim() || "Untitled Note";
    
    if (title.length > 500) {
      return NextResponse.json({ error: "Title is too long (max 500 characters)" }, { status: 400 });
    }

    const sql = neon(process.env.DATABASE_URL!);
    const newNote = await sql`
      INSERT INTO notes (user_id, title, content)
      VALUES (${session.user.id}, ${title}, '')
      RETURNING *
    `;

    return NextResponse.json(newNote[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create note:", error);
    return NextResponse.json({ error: "Failed to create note" }, { status: 500 });
  }
}
