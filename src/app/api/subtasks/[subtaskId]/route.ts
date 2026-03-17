import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Helper function to update task progress based on subtasks
async function updateTaskProgress(taskId: string) {
  const subtasks = await db.subtask.findMany({
    where: { taskId },
  });

  if (subtasks.length === 0) {
    await db.task.update({
      where: { id: taskId },
      data: { progress: 0 },
    });
    return;
  }

  const completedCount = subtasks.filter(st => st.completed).length;
  const progress = Math.round((completedCount / subtasks.length) * 100);

  await db.task.update({
    where: { id: taskId },
    data: { progress },
  });
}

// PUT /api/subtasks/[subtaskId] - Update a subtask
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ subtaskId: string }> }
) {
  try {
    const { subtaskId } = await params;
    const body = await request.json();
    const { title, completed, order } = body;

    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title.trim();
    if (completed !== undefined) updateData.completed = completed;
    if (order !== undefined) updateData.order = parseInt(order);

    // Get the subtask first to know the taskId
    const existingSubtask = await db.subtask.findUnique({
      where: { id: subtaskId },
    });

    if (!existingSubtask) {
      return NextResponse.json(
        { success: false, error: 'Unteraufgabe nicht gefunden' },
        { status: 404 }
      );
    }

    const subtask = await db.subtask.update({
      where: { id: subtaskId },
      data: updateData,
    });

    // Update task progress if completed status changed
    if (completed !== undefined) {
      await updateTaskProgress(existingSubtask.taskId);
    }

    return NextResponse.json({ success: true, data: subtask });
  } catch (error) {
    console.error('Error updating subtask:', error);
    return NextResponse.json(
      { success: false, error: 'Fehler beim Aktualisieren der Unteraufgabe' },
      { status: 500 }
    );
  }
}

// DELETE /api/subtasks/[subtaskId] - Delete a subtask
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ subtaskId: string }> }
) {
  try {
    const { subtaskId } = await params;

    // Get the subtask first to know the taskId
    const subtask = await db.subtask.findUnique({
      where: { id: subtaskId },
    });

    if (!subtask) {
      return NextResponse.json(
        { success: false, error: 'Unteraufgabe nicht gefunden' },
        { status: 404 }
      );
    }

    const taskId = subtask.taskId;

    await db.subtask.delete({
      where: { id: subtaskId },
    });

    // Update task progress
    await updateTaskProgress(taskId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting subtask:', error);
    return NextResponse.json(
      { success: false, error: 'Fehler beim Löschen der Unteraufgabe' },
      { status: 500 }
    );
  }
}
