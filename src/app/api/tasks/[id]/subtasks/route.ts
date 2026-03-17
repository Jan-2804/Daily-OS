import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/tasks/[id]/subtasks - Get all subtasks for a task
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const subtasks = await db.subtask.findMany({
      where: { taskId: id },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ success: true, data: subtasks });
  } catch (error) {
    console.error('Error fetching subtasks:', error);
    return NextResponse.json(
      { success: false, error: 'Fehler beim Laden der Unteraufgaben' },
      { status: 500 }
    );
  }
}

// POST /api/tasks/[id]/subtasks - Create a new subtask
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title } = body;

    if (!title || title.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Titel ist erforderlich' },
        { status: 400 }
      );
    }

    // Get the max order for new subtask
    const maxOrderSubtask = await db.subtask.findFirst({
      where: { taskId: id },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const newOrder = (maxOrderSubtask?.order ?? -1) + 1;

    const subtask = await db.subtask.create({
      data: {
        taskId: id,
        title: title.trim(),
        order: newOrder,
      },
    });

    // Update task progress
    await updateTaskProgress(id);

    return NextResponse.json({ success: true, data: subtask });
  } catch (error) {
    console.error('Error creating subtask:', error);
    return NextResponse.json(
      { success: false, error: 'Fehler beim Erstellen der Unteraufgabe' },
      { status: 500 }
    );
  }
}

// Helper function to update task progress based on subtasks
async function updateTaskProgress(taskId: string) {
  const subtasks = await db.subtask.findMany({
    where: { taskId },
  });

  if (subtasks.length === 0) return;

  const completedCount = subtasks.filter(st => st.completed).length;
  const progress = Math.round((completedCount / subtasks.length) * 100);

  await db.task.update({
    where: { id: taskId },
    data: { progress },
  });
}
