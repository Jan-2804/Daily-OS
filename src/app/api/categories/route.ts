import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/categories - Get all categories
export async function GET() {
  try {
    const categories = await db.category.findMany({
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ success: true, data: categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { success: false, error: 'Fehler beim Laden der Kategorien' },
      { status: 500 }
    );
  }
}

// POST /api/categories - Create a new category
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color, icon, description } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Name ist erforderlich' },
        { status: 400 }
      );
    }

    // Get the max order for new category
    const maxOrderCategory = await db.category.findFirst({
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const newOrder = (maxOrderCategory?.order ?? -1) + 1;

    const category = await db.category.create({
      data: {
        name: name.trim(),
        color: color || '#6366F1',
        icon: icon || null,
        description: description?.trim() || null,
        order: newOrder,
      },
    });

    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { success: false, error: 'Fehler beim Erstellen der Kategorie' },
      { status: 500 }
    );
  }
}
