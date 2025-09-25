import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'לא מורשה' }, { status: 401 });
    }

    const businesses = await prisma.business.findMany({
      where: { ownerId: session.user.id },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ data: businesses });
  } catch (error) {
    console.error('Error fetching businesses:', error);
    return NextResponse.json(
      { error: 'שגיאה בטעינת העסקים' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'לא מורשה' }, { status: 401 });
    }

    const body = await request.json();
    const { name, sector, minMargin } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'שם העסק נדרש' },
        { status: 400 }
      );
    }

    const business = await prisma.business.create({
      data: {
        ownerId: session.user.id,
        name,
        sector: sector || 'OTHER',
        minMargin: minMargin || 0.3,
      }
    });

    return NextResponse.json({ data: business });
  } catch (error) {
    console.error('Error creating business:', error);
    return NextResponse.json(
      { error: 'שגיאה ביצירת העסק' },
      { status: 500 }
    );
  }
}