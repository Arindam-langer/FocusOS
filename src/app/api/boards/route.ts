import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { neon } from "@neondatabase/serverless";

// GET: List all boards for the current user
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = neon(process.env.DATABASE_URL!);
    const boards = await sql`
      SELECT id, title, created_at, updated_at
      FROM boards
      WHERE user_id = ${session.user.id}
      ORDER BY updated_at DESC
    `;
    return NextResponse.json(boards);
  } catch (error) {
    console.error("Failed to fetch boards:", error);
    return NextResponse.json({ error: "Failed to fetch boards" }, { status: 500 });
  }
}

// POST: Create a new board
export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = body.title?.trim() || "Untitled Board";

    if (title.length > 500) {
      return NextResponse.json({ error: "Title is too long (max 500 characters)" }, { status: 400 });
    }

    const sql = neon(process.env.DATABASE_URL!);
    const newBoard = await sql`
      INSERT INTO boards (user_id, title)
      VALUES (${session.user.id}, ${title})
      RETURNING *
    `;

    return NextResponse.json(newBoard[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create board:", error);
    return NextResponse.json({ error: "Failed to create board" }, { status: 500 });
  }
}
