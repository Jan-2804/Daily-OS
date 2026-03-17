import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/tags - Get all tags
export async function GET() {
  try {
    const tags = await db.tag.findMany({
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ success: true, data: tags });
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json(
      { success: false, error: 'Fehler beim Laden der Tags' },
      { status: 500 }
    );
  }
}

// POST /api/tags - Create a new tag
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Name ist erforderlich' },
        { status: 400 }
      );
    }

    // Check if tag already exists
    const existingTag = await db.tag.findFirst({
      where: { name: name.trim() },
    });

    if (existingTag) {
      return NextResponse.json({ success: true, data: existingTag });
    }

    const tag = await db.tag.create({
      data: {
        name: name.trim(),
        color: color || '#8B5CF6',
      },
    });

    return NextResponse.json({ success: true, data: tag });
  } catch (error) {
    console.error('Error creating tag:', error);
    return NextResponse.json(
      { success: false, error: 'Fehler beim Erstellen des Tags' },
      { status: 500 }
    );
  }
}
