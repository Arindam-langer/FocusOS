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

    const sql = neon(process.env.DATABASE_URL!);

    // Run as a pseudo-transaction by doing a bulk delete then bulk insert
    // Since Neon serverless doesn't support interactive transactions over HTTP easily without pooling,
    // we do it this way for MVP speed.

    await sql`
      DELETE FROM board_objects 
      WHERE board_id = ${id} AND user_id = ${session.user.id}
    `;

    if (objects.length > 0) {
      // Prepare values for bulk insert. We stringify the JSON content.
      // Format for Postgres jsonb is string.
      
      const values = objects.map(o => [
        o.id,
        id, // board_id
        session.user!.id,
        o.type,
        o.x,
        o.y,
        o.width,
        o.height,
        JSON.stringify(o.content),
        o.zIndex
      ]);

      // Using the helper to batch insert
      // In @neondatabase/serverless, dynamic multiple inserts require UNNEST or specific array formatting
      // Easiest is to map promises if array is small, but for performance:
      
      const insertPromises = objects.map(o => sql`
        INSERT INTO board_objects (id, board_id, user_id, type, x, y, width, height, content, z_index)
        VALUES (${o.id}, ${id}, ${session.user!.id}, ${o.type}, ${o.x}, ${o.y}, ${o.width}, ${o.height}, ${JSON.stringify(o.content)}::jsonb, ${o.zIndex})
      `);
      
      await Promise.all(insertPromises);
    }

    return NextResponse.json({ success: true, savedCount: objects.length });
  } catch (error) {
    console.error("Failed to save board objects:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
