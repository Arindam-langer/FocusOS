import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { neon } from "@neondatabase/serverless";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = neon(process.env.DATABASE_URL!);
    const notes = await sql`
      SELECT * FROM notes
      WHERE id = ${id} AND user_id = ${session.user.id}
    `;

    if (notes.length === 0) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    return NextResponse.json(notes[0]);
  } catch (error) {
    console.error("Failed to fetch note:", error);
    return NextResponse.json({ error: "Failed to fetch note" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    
    if (body.title && body.title.length > 500) {
      return NextResponse.json({ error: "Title is too long (max 500 characters)" }, { status: 400 });
    }
    
    if (body.content && body.content.length > 100000) {
      return NextResponse.json({ error: "Content is too large (max 100,000 characters)" }, { status: 400 });
    }

    const sql = neon(process.env.DATABASE_URL!);

    let updatedNote;

    if (body.title !== undefined && body.content !== undefined) {
      updatedNote = await sql`
        UPDATE notes
        SET title = ${body.title}, content = ${body.content}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id} AND user_id = ${session.user.id}
        RETURNING *
      `;
    } else if (body.title !== undefined) {
      updatedNote = await sql`
        UPDATE notes
        SET title = ${body.title}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id} AND user_id = ${session.user.id}
        RETURNING *
      `;
    } else if (body.content !== undefined) {
      updatedNote = await sql`
        UPDATE notes
        SET content = ${body.content}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id} AND user_id = ${session.user.id}
        RETURNING *
      `;
    }

    if (!updatedNote || updatedNote.length === 0) {
      return NextResponse.json({ error: "Note not found or no valid fields provided" }, { status: 404 });
    }

    return NextResponse.json(updatedNote[0]);
  } catch (error) {
    console.error("Failed to update note:", error);
    return NextResponse.json({ error: "Failed to update note" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sql = neon(process.env.DATABASE_URL!);
    const deletedNote = await sql`
      DELETE FROM notes
      WHERE id = ${id} AND user_id = ${session.user.id}
      RETURNING id
    `;

    if (deletedNote.length === 0) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete note:", error);
    return NextResponse.json({ error: "Failed to delete note" }, { status: 500 });
  }
}
