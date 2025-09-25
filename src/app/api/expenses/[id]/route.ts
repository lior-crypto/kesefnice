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

    const { name, amount, frequency, date, type } = await request.json();

    // Verify ownership through business
    const expense = await prisma.fixedExpense.findFirst({
      where: { 
        id: params.id,
        business: { ownerId: session.user.id }
      }
    }) || await prisma.variableExpense.findFirst({
      where: { 
        id: params.id,
        business: { ownerId: session.user.id }
      }
    });

    if (!expense) {
      return NextResponse.json(
        { error: 'הוצאה לא נמצאה' },
        { status: 404 }
      );
    }

    let updatedExpense;

    if (type === 'fixed') {
      updatedExpense = await prisma.fixedExpense.update({
        where: { id: params.id },
        data: {
          name,
          amount: parseFloat(amount),
          frequency: frequency || 'MONTHLY',
        }
      });
    } else {
      updatedExpense = await prisma.variableExpense.update({
        where: { id: params.id },
        data: {
          name,
          amount: parseFloat(amount),
          date: new Date(date),
        }
      });
    }

    return NextResponse.json({ expense: updatedExpense });
  } catch (error) {
    console.error('Error updating expense:', error);
    return NextResponse.json(
      { error: 'שגיאה בעדכון ההוצאה' },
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

    // Try to find and delete from both tables
    const fixedExpense = await prisma.fixedExpense.findFirst({
      where: { 
        id: params.id,
        business: { ownerId: session.user.id }
      }
    });

    const variableExpense = await prisma.variableExpense.findFirst({
      where: { 
        id: params.id,
        business: { ownerId: session.user.id }
      }
    });

    if (!fixedExpense && !variableExpense) {
      return NextResponse.json(
        { error: 'הוצאה לא נמצאה' },
        { status: 404 }
      );
    }

    if (fixedExpense) {
      await prisma.fixedExpense.delete({
        where: { id: params.id }
      });
    } else {
      await prisma.variableExpense.delete({
        where: { id: params.id }
      });
    }

    return NextResponse.json({ message: 'הוצאה נמחקה בהצלחה' });
  } catch (error) {
    console.error('Error deleting expense:', error);
    return NextResponse.json(
      { error: 'שגיאה במחיקת ההוצאה' },
      { status: 500 }
    );
  }
}
