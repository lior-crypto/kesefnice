import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'לא מורשה' }, { status: 401 });
    }

    const { amount, source, date } = await request.json();

    // Verify ownership through business
    const revenue = await prisma.revenue.findFirst({
      where: { 
        id: params.id,
        business: { ownerId: session.user.id }
      }
    });

    if (!revenue) {
      return NextResponse.json(
        { error: 'הכנסה לא נמצאה' },
        { status: 404 }
      );
    }

    const updatedRevenue = await prisma.revenue.update({
      where: { id: params.id },
      data: {
        amount: parseFloat(amount),
        source,
        date: new Date(date),
      }
    });

    return NextResponse.json({ revenue: updatedRevenue });
  } catch (error) {
    console.error('Error updating revenue:', error);
    return NextResponse.json(
      { error: 'שגיאה בעדכון ההכנסה' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'לא מורשה' }, { status: 401 });
    }

    // Verify ownership through business
    const revenue = await prisma.revenue.findFirst({
      where: { 
        id: params.id,
        business: { ownerId: session.user.id }
      }
    });

    if (!revenue) {
      return NextResponse.json(
        { error: 'הכנסה לא נמצאה' },
        { status: 404 }
      );
    }

    await prisma.revenue.delete({
      where: { id: params.id }
    });

    return NextResponse.json({ message: 'הכנסה נמחקה בהצלחה' });
  } catch (error) {
    console.error('Error deleting revenue:', error);
    return NextResponse.json(
      { error: 'שגיאה במחיקת ההכנסה' },
      { status: 500 }
    );
  }
}
