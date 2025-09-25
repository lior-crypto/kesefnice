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
    const type = searchParams.get('type'); // 'fixed' or 'variable'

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

    let expenses = [];

    if (type === 'fixed') {
      expenses = await prisma.fixedExpense.findMany({
        where: { 
          businessId,
          deletedAt: null // Only get non-deleted records
        },
        orderBy: { createdAt: 'desc' }
      });
    } else if (type === 'variable') {
      expenses = await prisma.variableExpense.findMany({
        where: { 
          businessId,
          deletedAt: null // Only get non-deleted records
        },
        orderBy: { date: 'desc' }
      });
    } else {
      // Return both types
      const [fixedExpenses, variableExpenses] = await Promise.all([
        prisma.fixedExpense.findMany({
          where: { 
            businessId,
            deletedAt: null // Only get non-deleted records
          },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.variableExpense.findMany({
          where: { 
            businessId,
            deletedAt: null // Only get non-deleted records
          },
          orderBy: { date: 'desc' }
        })
      ]);
      
      expenses = {
        fixed: fixedExpenses,
        variable: variableExpenses
      };
    }

    return NextResponse.json({ data: expenses });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    return NextResponse.json(
      { error: 'שגיאה בטעינת ההוצאות' },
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

    const { businessId, name, amount, type, frequency, date } = await request.json();

    if (!businessId || !name || !amount) {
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

    let expense;

    if (type === 'fixed') {
      expense = await prisma.fixedExpense.create({
        data: {
          businessId,
          name,
          amount: parseFloat(amount),
          frequency: frequency || 'MONTHLY',
        }
      });
    } else {
      expense = await prisma.variableExpense.create({
        data: {
          businessId,
          name,
          amount: parseFloat(amount),
          date: new Date(date),
        }
      });
    }

    return NextResponse.json({ data: expense }, { status: 201 });
  } catch (error) {
    console.error('Error creating expense:', error);
    return NextResponse.json(
      { error: 'שגיאה ביצירת ההוצאה' },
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
    const expenseId = searchParams.get('expenseId');
    const type = searchParams.get('type'); // 'fixed' or 'variable'

    if (!businessId || !expenseId || !type) {
      return NextResponse.json(
        { error: 'מזהה עסק, מזהה הוצאה וסוג נדרשים' },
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

    // Soft delete the expense
    if (type === 'fixed') {
      await prisma.fixedExpense.update({
        where: { id: expenseId },
        data: { deletedAt: new Date() }
      });
    } else {
      await prisma.variableExpense.update({
        where: { id: expenseId },
        data: { deletedAt: new Date() }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting expense:', error);
    return NextResponse.json(
      { error: 'שגיאה במחיקת ההוצאה' },
      { status: 500 }
    );
  }
}
