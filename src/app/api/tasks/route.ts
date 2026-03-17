import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import type { Task, TaskPriority, TaskStatus } from '@/types'

// GET /api/tasks - Get all tasks
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'default-user'
    
    const tasks = await db.task.findMany({
      where: { userId },
      include: {
        subtasks: true,
        tags: {
          include: {
            tag: true
          }
        },
        category: true,
      },
      orderBy: [
        { isPinned: 'desc' },
        { dueDate: 'asc' },
        { priority: 'desc' },
      ],
    })
    
    return NextResponse.json({ success: true, data: tasks })
  } catch (error) {
    console.error('Error fetching tasks:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tasks' },
      { status: 500 }
    )
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      title,
      description,
      dueDate,
      dueTime,
      priority = 'medium',
      categoryId,
      duration,
      isPinned = false,
      userId = 'default-user',
    } = body
    
    if (!title) {
      return NextResponse.json(
        { success: false, error: 'Title is required' },
        { status: 400 }
      )
    }
    
    const task = await db.task.create({
      data: {
        userId,
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : null,
        dueTime,
        priority: priority as TaskPriority,
        categoryId,
        duration,
        isPinned,
        status: 'todo',
      },
      include: {
        subtasks: true,
        tags: {
          include: {
            tag: true
          }
        },
        category: true,
      },
    })
    
    return NextResponse.json({ success: true, data: task })
  } catch (error) {
    console.error('Error creating task:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create task' },
      { status: 500 }
    )
  }
}
