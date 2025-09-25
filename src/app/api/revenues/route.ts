import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'לא מורשה' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    const month = searchParams.get('month'); // YYYY-MM format

    if (!businessId) {
      return NextResponse.json(
        { error: 'מזהה עסק נדרש' },
        { status: 400 }
      );
    }

    // Verify business ownership
    const business = await prisma.business.findFirst({
      where: { 
        id: businessId,
        ownerId: session.user.id 
      }
    });

    if (!business) {
      return NextResponse.json(
        { error: 'עסק לא נמצא' },
        { status: 404 }
      );
    }

    let whereClause: any = { 
      businessId,
      deletedAt: null // Only get non-deleted records
    };

    if (month) {
      const [year, monthNum] = month.split('-').map(Number);
      const startDate = new Date(year, monthNum - 1, 1);
      const endDate = new Date(year, monthNum, 0);
      
      whereClause.date = {
        gte: startDate,
        lte: endDate
      };
    }

    const revenues = await prisma.revenue.findMany({
      where: whereClause,
      orderBy: { date: 'desc' }
    });

    return NextResponse.json({ data: revenues });
  } catch (error) {
    console.error('Error fetching revenues:', error);
    return NextResponse.json(
      { error: 'שגיאה בטעינת ההכנסות' },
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

    const { businessId, amount, source, date } = await request.json();

    if (!businessId || !amount || !source) {
      return NextResponse.json(
        { error: 'שדות חובה חסרים' },
        { status: 400 }
      );
    }

    // Verify business ownership
    const business = await prisma.business.findFirst({
      where: { 
        id: businessId,
        ownerId: session.user.id 
      }
    });

    if (!business) {
      return NextResponse.json(
        { error: 'עסק לא נמצא' },
        { status: 404 }
      );
    }

    const revenue = await prisma.revenue.create({
      data: {
        businessId,
        amount: parseFloat(amount),
        source,
        date: new Date(date),
      }
    });

    return NextResponse.json({ data: revenue }, { status: 201 });
  } catch (error) {
    console.error('Error creating revenue:', error);
    return NextResponse.json(
      { error: 'שגיאה ביצירת ההכנסה' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'לא מורשה' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    const revenueId = searchParams.get('revenueId');

    if (!businessId || !revenueId) {
      return NextResponse.json(
        { error: 'מזהה עסק ומזהה הכנסה נדרשים' },
        { status: 400 }
      );
    }

    // Verify business ownership
    const business = await prisma.business.findFirst({
      where: { 
        id: businessId,
        ownerId: session.user.id 
      }
    });

    if (!business) {
      return NextResponse.json(
        { error: 'עסק לא נמצא' },
        { status: 404 }
      );
    }

    // Soft delete the revenue
    await prisma.revenue.update({
      where: { id: revenueId },
      data: { deletedAt: new Date() }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting revenue:', error);
    return NextResponse.json(
      { error: 'שגיאה במחיקת ההכנסה' },
      { status: 500 }
    );
  }
}
