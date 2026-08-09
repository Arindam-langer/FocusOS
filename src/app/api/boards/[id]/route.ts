import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { neon } from "@neondatabase/serverless";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET: Fetch a single board with all its objects
export async function GET(_request: Request, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const sql = neon(process.env.DATABASE_URL!);

    const boards = await sql`
      SELECT id, title, created_at, updated_at
      FROM boards
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    if (boards.length === 0) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    const objects = await sql`
      SELECT id, type, x, y, width, height, content, z_index
      FROM board_objects
      WHERE board_id = ${id} AND user_id = ${session.user.id}
      ORDER BY z_index ASC
    `;

    return NextResponse.json({
      ...boards[0],
      objects,
    });
  } catch (error) {
    console.error("Failed to fetch board:", error);
    return NextResponse.json({ error: "Failed to fetch board" }, { status: 500 });
  }
}

// PUT: Rename a board
export async function PUT(request: Request, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json();
    const { title } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    
    if (title.length > 500) {
      return NextResponse.json({ error: "Title is too long (max 500 characters)" }, { status: 400 });
    }

    const sql = neon(process.env.DATABASE_URL!);
    const updated = await sql`
      UPDATE boards
      SET title = ${title.trim()}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id} AND user_id = ${session.user.id}
      RETURNING *
    `;

    if (updated.length === 0) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("Failed to update board:", error);
    return NextResponse.json({ error: "Failed to update board" }, { status: 500 });
  }
}

// DELETE: Delete a board and all its objects (CASCADE)
export async function DELETE(_request: Request, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const sql = neon(process.env.DATABASE_URL!);
    const deleted = await sql`
      DELETE FROM boards
      WHERE id = ${id} AND user_id = ${session.user.id}
      RETURNING id
    `;

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, id: deleted[0].id });
  } catch (error) {
    console.error("Failed to delete board:", error);
    return NextResponse.json({ error: "Failed to delete board" }, { status: 500 });
  }
}
