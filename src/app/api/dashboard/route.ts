import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { calculateMonthlyFixedExpenses, calculateMonthlyRevenue, calculateMonthlyNetProfit } from '@/lib/calculations';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'לא מורשה' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');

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

    const currentDate = new Date();
    const currentMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

    // Get all data for the business
    const [fixedExpenses, variableExpenses, revenues] = await Promise.all([
      prisma.fixedExpense.findMany({
        where: { businessId }
      }),
      prisma.variableExpense.findMany({
        where: { businessId }
      }),
      prisma.revenue.findMany({
        where: { businessId }
      })
    ]);

    // Calculate current month data
    const monthlyFixed = calculateMonthlyFixedExpenses(fixedExpenses);
    const monthlyRevenue = calculateMonthlyRevenue(revenues, currentMonth);
    const monthlyNetProfit = calculateMonthlyNetProfit(
      revenues,
      fixedExpenses,
      variableExpenses,
      currentMonth
    );

    // Get recent expenses (last 5)
    const recentExpenses = variableExpenses
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    // Get recent revenues (last 5)
    const recentRevenues = revenues
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    // Calculate monthly trends for last 6 months
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i--) {
      const month = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthRevenue = calculateMonthlyRevenue(revenues, month);
      const monthExpenses = calculateMonthlyFixedExpenses(fixedExpenses) + 
        variableExpenses
          .filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === month.getMonth() && 
                   expenseDate.getFullYear() === month.getFullYear();
          })
          .reduce((sum, expense) => sum + expense.amount, 0);
      
      monthlyTrends.push({
        month: month.toLocaleDateString('he-IL', { month: 'short', year: 'numeric' }),
        revenue: monthRevenue,
        expenses: monthExpenses,
        profit: monthRevenue - monthExpenses
      });
    }

    const dashboardData = {
      currentMonth: {
        revenue: monthlyRevenue,
        expenses: monthlyFixed + variableExpenses
          .filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === currentMonth.getMonth() && 
                   expenseDate.getFullYear() === currentMonth.getFullYear();
          })
          .reduce((sum, expense) => sum + expense.amount, 0),
        profit: monthlyNetProfit,
        profitMargin: monthlyRevenue > 0 ? (monthlyNetProfit / monthlyRevenue) * 100 : 0
      },
      recentExpenses: recentExpenses.map(expense => ({
        id: expense.id,
        name: expense.name,
        amount: expense.amount,
        date: expense.date.toISOString().split('T')[0]
      })),
      recentRevenues: recentRevenues.map(revenue => ({
        id: revenue.id,
        source: revenue.source,
        amount: revenue.amount,
        date: revenue.date.toISOString().split('T')[0]
      })),
      monthlyTrends
    };

    return NextResponse.json({ data: dashboardData });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      { error: 'שגיאה בטעינת נתוני הלוח בקרה' },
      { status: 500 }
    );
  }
}
