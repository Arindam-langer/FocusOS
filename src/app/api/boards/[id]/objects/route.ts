import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { neon } from "@neondatabase/serverless";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// PUT: Batch update all objects for a board
export async function PUT(request: Request, { params }: RouteParams) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await request.json();
    const { objects } = body;

    console.log("Saving objects:", JSON.stringify(objects, null, 2));

    if (!Array.isArray(objects)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    if (objects.length > 500) {
      return NextResponse.json({ error: "Too many objects. Maximum allowed is 500." }, { status: 400 });
    }

    const sql = neon(process.env.DATABASE_URL!);

    const boardCheck = await sql`
      SELECT id FROM boards WHERE id = ${id} AND user_id = ${session.user.id}
    `;
    if (boardCheck.length === 0) {
      return NextResponse.json({ error: "Board not found or unauthorized" }, { status: 404 });
    }

    const deleteQuery = sql`
      DELETE FROM board_objects 
      WHERE board_id = ${id} AND user_id = ${session.user.id}
    `;

    const insertQueries = objects.map(o => sql`
      INSERT INTO board_objects (id, board_id, user_id, type, x, y, width, height, content, z_index)
      VALUES (${o.id}, ${id}, ${session.user!.id}, ${o.type}, ${o.x}, ${o.y}, ${o.width}, ${o.height}, ${JSON.stringify(o.content)}::jsonb, ${o.zIndex})
    `);

    await sql.transaction([deleteQuery, ...insertQueries]);

    return NextResponse.json({ success: true, savedCount: objects.length });
  } catch (error) {
    console.error("Failed to save board objects:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
