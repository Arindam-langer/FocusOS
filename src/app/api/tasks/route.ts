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
    const tasks = await sql`
      SELECT id, title, category, status, priority, created_at, updated_at 
      FROM tasks 
      WHERE user_id = ${session.user.id}
      ORDER BY created_at DESC
    `;
    return NextResponse.json(tasks);
  } catch (error) {
    console.error("Failed to fetch tasks:", error);
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const { title, category, status = 'todo', priority = 'medium' } = body;
    
    if (!title) return NextResponse.json({ error: "Title is required" }, { status: 400 });
    if (title.length > 500) return NextResponse.json({ error: "Title is too long (max 500)" }, { status: 400 });
    if (category && category.length > 100) return NextResponse.json({ error: "Category is too long (max 100)" }, { status: 400 });
    if (status.length > 50) return NextResponse.json({ error: "Status is too long" }, { status: 400 });
    if (priority.length > 50) return NextResponse.json({ error: "Priority is too long" }, { status: 400 });

    const sql = neon(process.env.DATABASE_URL!);
    const newTask = await sql`
      INSERT INTO tasks (user_id, title, category, status, priority)
      VALUES (${session.user.id}, ${title}, ${category || null}, ${status}, ${priority})
      RETURNING *
    `;
    
    return NextResponse.json(newTask[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create task:", error);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const { id, title, category, status, priority } = body;
    
    if (!id) return NextResponse.json({ error: "Task ID is required" }, { status: 400 });
    if (title && title.length > 500) return NextResponse.json({ error: "Title is too long (max 500)" }, { status: 400 });
    if (category && category.length > 100) return NextResponse.json({ error: "Category is too long (max 100)" }, { status: 400 });
    if (status && status.length > 50) return NextResponse.json({ error: "Status is too long" }, { status: 400 });
    if (priority && priority.length > 50) return NextResponse.json({ error: "Priority is too long" }, { status: 400 });

    const sql = neon(process.env.DATABASE_URL!);
    // Using explicit parameter mapping to safely handle potential undefined values
    const updatedTask = await sql`
      UPDATE tasks 
      SET 
        title = COALESCE(${title || null}, title),
        category = COALESCE(${category || null}, category),
        status = COALESCE(${status || null}, status),
        priority = COALESCE(${priority || null}, priority),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id} AND user_id = ${session.user.id}
      RETURNING *
    `;

    if (updatedTask.length === 0) {
      return NextResponse.json({ error: "Task not found or unauthorized" }, { status: 404 });
    }
    
    return NextResponse.json(updatedTask[0]);
  } catch (error) {
    console.error("Failed to update task:", error);
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    
    if (!id) return NextResponse.json({ error: "Task ID is required" }, { status: 400 });

    const sql = neon(process.env.DATABASE_URL!);
    const deleted = await sql`
      DELETE FROM tasks 
      WHERE id = ${id} AND user_id = ${session.user.id}
      RETURNING id
    `;

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Task not found or unauthorized" }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, id: deleted[0].id });
  } catch (error) {
    console.error("Failed to delete task:", error);
    return NextResponse.json({ error: "Failed to delete task" }, { status: 500 });
  }
}
