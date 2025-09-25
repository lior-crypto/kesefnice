'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { formatCurrency, calculateNetCost, calculateIncomeTax, calculateNationalInsurance } from '@/lib/calculations';
import ExpenseForm from '@/components/ExpenseForm';
import RevenueForm from '@/components/RevenueForm';

interface Business {
  id: string;
  name: string;
  sector: string;
  minMargin: number;
}

interface FixedExpense {
  id: string;
  name: string;
  amount: number;
  frequency: string;
  createdAt: Date;
}

interface VariableExpense {
  id: string;
  name: string;
  amount: number;
  date: string;
}

interface Revenue {
  id: string;
  source: string;
  amount: number;
  date: string;
}

export default function BusinessDashboard() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const businessId = params.id as string;

  const [business, setBusiness] = useState<Business | null>(null);
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>([]);
  const [variableExpenses, setVariableExpenses] = useState<VariableExpense[]>([]);
  const [revenues, setRevenues] = useState<Revenue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'expenses' | 'revenues' | 'reports'>('overview');
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showRevenueForm, setShowRevenueForm] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM format
  const [reportPeriod, setReportPeriod] = useState<'monthly' | 'quarterly' | 'semi-annual' | 'annual'>('monthly');
  const [reportYear, setReportYear] = useState(new Date().getFullYear());

  // טעינת נתוני העסק
  useEffect(() => {
    const fetchBusinessData = async () => {
      if (!session?.user?.id || !businessId) return;
      
      try {
        setLoading(true);
        const [businessRes, expensesRes, revenuesRes] = await Promise.all([
          fetch('/api/businesses'),
          fetch(`/api/expenses?businessId=${businessId}`),
          fetch(`/api/revenues?businessId=${businessId}`)
        ]);
        
        const [businessResult, expensesResult, revenuesResult] = await Promise.all([
          businessRes.json(),
          expensesRes.json(),
          revenuesRes.json()
        ]);
        
        if (businessResult.error || expensesResult.error || revenuesResult.error) {
          setError('שגיאה בטעינת נתוני העסק');
        } else {
          const foundBusiness = businessResult.data.find((b: Business) => b.id === businessId);
          if (foundBusiness) {
            setBusiness(foundBusiness);
          } else {
            setError('עסק לא נמצא');
          }
          setFixedExpenses(expensesResult.data?.fixed || []);
          setVariableExpenses(expensesResult.data?.variable || []);
          setRevenues(revenuesResult.data || []);
        }
      } catch (err) {
        setError('שגיאה בטעינת נתוני העסק');
        console.error('Business data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBusinessData();
  }, [session, businessId]);

  const calculateMonthlyFixed = () => {
    const validExpenses = fixedExpenses.filter(expense => {
      // More strict validation
      if (!expense || !expense.frequency || expense.amount === undefined || expense.amount === null) {
        return false;
      }
      
      // Convert to number and validate
      const amount = Number(expense.amount);
      
      if (isNaN(amount) || amount < 0) {
        return false;
      }
      
      // Check for suspiciously large amounts (more than 100,000 NIS per expense)
      if (amount > 100000) {
        return false; // Skip this expense entirely
      }
      
      return true;
    });
    
    const result = validExpenses.reduce((total, expense) => {
      const amount = Number(expense.amount);
      const monthlyAmount = expense.frequency === 'MONTHLY' ? amount : amount / 12;
      return total + monthlyAmount;
      }, 0);
    
    return result;
  };

  const calculateSelectedMonthVariable = () => {
    const [year, month] = selectedMonth.split('-').map(Number);
    
    const result = variableExpenses
      .filter(expense => {
        if (!expense || !expense.date || expense.amount === undefined) {
          return false;
        }
        
        const amount = Number(expense.amount);
        if (isNaN(amount) || amount < 0) {
          return false;
        }
        
        if (amount > 100000) {
          return false;
        }
        
        return true;
      })
      .filter(expense => {
        const expenseDate = new Date(expense.date);
        const isInMonth = expenseDate.getMonth() === (month - 1) && expenseDate.getFullYear() === year;
        return isInMonth;
      })
      .reduce((total, expense) => {
        const amount = Number(expense.amount);
        return total + amount;
      }, 0);
    
    return result;
  };

  const calculateSelectedMonthRevenue = () => {
    const [year, month] = selectedMonth.split('-').map(Number);
    
    return revenues
      .filter(revenue => {
        if (!revenue || !revenue.date || revenue.amount === undefined) return false;
        
        // Validate revenue amount
        const amount = Number(revenue.amount);
        if (isNaN(amount) || amount < 0) return false;
        
        // Check for suspiciously large amounts (more than 1 million per revenue)
        if (amount > 1000000) {
          console.warn(`Revenue ${revenue.source} has suspiciously large amount: ${amount}. Skipping.`);
          return false;
        }
        
        return true;
      })
      .filter(revenue => {
        const revenueDate = new Date(revenue.date);
        return revenueDate.getMonth() === (month - 1) && revenueDate.getFullYear() === year;
      })
      .reduce((total, revenue) => total + Number(revenue.amount), 0);
  };

  // Helper function to get months in a period
  const getMonthsInPeriod = (period: string, year: number) => {
    const months = [];
    
    switch (period) {
      case 'monthly':
        const currentMonth = new Date().getMonth() + 1;
        months.push({ year, month: currentMonth, name: getMonthName(currentMonth) });
        break;
      case 'quarterly':
        const currentQuarter = Math.ceil((new Date().getMonth() + 1) / 3);
        const startMonth = (currentQuarter - 1) * 3 + 1;
        for (let i = 0; i < 3; i++) {
          const month = startMonth + i;
          months.push({ year, month, name: getMonthName(month) });
        }
        break;
      case 'semi-annual':
        const currentHalf = Math.ceil((new Date().getMonth() + 1) / 6);
        const startMonthSemi = (currentHalf - 1) * 6 + 1;
        for (let i = 0; i < 6; i++) {
          const month = startMonthSemi + i;
          months.push({ year, month, name: getMonthName(month) });
        }
        break;
      case 'annual':
        for (let i = 1; i <= 12; i++) {
          months.push({ year, month: i, name: getMonthName(i) });
        }
        break;
    }
    
    return months;
  };

  // Helper function to get month name in Hebrew
  const getMonthName = (month: number) => {
    const monthNames = [
      'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
      'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
    ];
    return monthNames[month - 1];
  };

  // Israeli tax brackets calculation (2024)
  const calculateIsraeliTax = (annualIncome: number) => {
    if (annualIncome <= 0) return 0;
    
    const brackets = [
      { min: 0, max: 84120, rate: 0.10 },
      { min: 84120, max: 120720, rate: 0.14 },
      { min: 120720, max: 193800, rate: 0.20 },
      { min: 193800, max: 269280, rate: 0.31 },
      { min: 269280, max: 560280, rate: 0.35 },
      { min: 560280, max: 721560, rate: 0.47 },
      { min: 721560, max: Infinity, rate: 0.50 }
    ];
    
    let tax = 0;
    let remainingIncome = annualIncome;
    
    for (const bracket of brackets) {
      if (remainingIncome <= 0) break;
      
      const taxableInBracket = Math.min(remainingIncome, bracket.max - bracket.min);
      tax += taxableInBracket * bracket.rate;
      remainingIncome -= taxableInBracket;
    }
    
    return Math.round(tax);
  };

  // Calculate data for a specific month
  const calculateMonthData = (year: number, month: number) => {
    const monthlyRevenue = revenues
      .filter(revenue => {
        if (!revenue || !revenue.date || revenue.amount === undefined) return false;
        
        // Validate revenue amount
        const amount = Number(revenue.amount);
        if (isNaN(amount) || amount < 0) return false;
        
        // Check for suspiciously large amounts (more than 1 million per revenue)
        if (amount > 1000000) {
          console.warn(`Revenue ${revenue.source} has suspiciously large amount: ${amount}. Skipping.`);
          return false;
        }
        
        return true;
      })
      .filter(revenue => {
        const revenueDate = new Date(revenue.date);
        return revenueDate.getMonth() === (month - 1) && revenueDate.getFullYear() === year;
      })
      .reduce((total, revenue) => total + Number(revenue.amount), 0);

    // Only calculate expenses if there are revenues
    let monthlyFixed = 0;
    let monthlyVariable = 0;
    let totalExpenses = 0;
    
    if (monthlyRevenue > 0) {
      monthlyFixed = calculateMonthlyFixed();
      
      monthlyVariable = variableExpenses
        .filter(expense => {
          if (!expense || !expense.date || expense.amount === undefined) return false;
          const amount = Number(expense.amount);
          if (isNaN(amount) || amount < 0 || amount > 100000) return false;
          return true;
        })
        .filter(expense => {
          const expenseDate = new Date(expense.date);
          return expenseDate.getMonth() === (month - 1) && expenseDate.getFullYear() === year;
        })
        .reduce((total, expense) => total + Number(expense.amount), 0);

      totalExpenses = monthlyFixed + monthlyVariable;
    }

    const netRevenue = calculateNetCost(monthlyRevenue);
    const vatAmount = monthlyRevenue - netRevenue;
    
    // Calculate VAT refunds (החזרי מעמ) as 18% of expenses
    const vatRefunds = totalExpenses * 0.18;
    
    const profit = netRevenue - totalExpenses + vatRefunds; // Add VAT refunds to profit
    const profitMargin = netRevenue > 0 ? (profit / netRevenue) * 100 : 0;

    return {
      month,
      monthName: getMonthName(month),
      grossRevenue: monthlyRevenue,
      netRevenue,
      totalExpenses,
      vatAmount,
      vatRefunds,
      profit,
      profitMargin,
      hasRevenue: monthlyRevenue > 0
    };
  };

  // Calculate financial metrics
  const monthlyFixed = calculateMonthlyFixed();
  const selectedMonthVariable = calculateSelectedMonthVariable();
  const selectedMonthRevenue = calculateSelectedMonthRevenue();
  const totalExpenses = monthlyFixed + selectedMonthVariable;
  const netRevenue = calculateNetCost(selectedMonthRevenue);
  const vatAmount = selectedMonthRevenue - netRevenue;
  const profit = netRevenue - totalExpenses;
  
  // Calculate profit margin based on net revenue
  const profitMargin = netRevenue > 0 ? (profit / netRevenue) * 100 : 0;
  
  // Use the corrected values for display
  const displayTotalExpenses = totalExpenses;
  const displayProfit = profit;
  const displayProfitMargin = profitMargin;

  // Calculate annual data
  const calculateAnnualData = (year: number) => {
    let annualRevenue = 0;
    let annualExpenses = 0;
    
    // Calculate annual revenue
    annualRevenue = revenues
      .filter(revenue => {
        if (!revenue || !revenue.date || revenue.amount === undefined) return false;
        const amount = Number(revenue.amount);
        if (isNaN(amount) || amount < 0 || amount > 1000000) return false;
        return true;
      })
      .filter(revenue => {
        const revenueDate = new Date(revenue.date);
        return revenueDate.getFullYear() === year;
      })
      .reduce((total, revenue) => total + Number(revenue.amount), 0);

    // Calculate annual expenses (only if there are revenues)
    if (annualRevenue > 0) {
      const annualFixed = calculateMonthlyFixed() * 12; // Convert monthly to annual
      
      const annualVariable = variableExpenses
        .filter(expense => {
          if (!expense || !expense.date || expense.amount === undefined) return false;
          const amount = Number(expense.amount);
          if (isNaN(amount) || amount < 0 || amount > 100000) return false;
          return true;
        })
        .filter(expense => {
          const expenseDate = new Date(expense.date);
          return expenseDate.getFullYear() === year;
        })
        .reduce((total, expense) => total + Number(expense.amount), 0);

      annualExpenses = annualFixed + annualVariable;
    }

    const annualNetRevenue = calculateNetCost(annualRevenue);
    const annualVatAmount = annualRevenue - annualNetRevenue;
    
    // Calculate annual VAT refunds as 18% of expenses
    const annualVatRefunds = annualExpenses * 0.18;
    
    const annualProfit = annualNetRevenue - annualExpenses + annualVatRefunds;
    const annualTax = calculateIsraeliTax(annualProfit);
    const annualProfitAfterTax = annualProfit - annualTax;
    const annualProfitMargin = annualNetRevenue > 0 ? (annualProfit / annualNetRevenue) * 100 : 0;

    return {
      grossRevenue: annualRevenue,
      netRevenue: annualNetRevenue,
      totalExpenses: annualExpenses,
      vatAmount: annualVatAmount,
      vatRefunds: annualVatRefunds,
      profit: annualProfit,
      tax: annualTax,
      profitAfterTax: annualProfitAfterTax,
      profitMargin: annualProfitMargin,
      hasRevenue: annualRevenue > 0
    };
  };
  
  // Debug: Log revenue data to identify corrupted records
  console.log('Revenue Debug:', {
    totalRevenues: revenues.length,
    revenues: revenues.map(r => ({
      id: r.id,
      source: r.source,
      amount: r.amount,
      date: r.date
    }))
  });
  

  const handleAddExpense = async (expenseData: any) => {
    try {
      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...expenseData,
          businessId: businessId,
        }),
      });

      const result = await response.json();
      if (result.error) {
        setError(result.error);
      } else {
        if (expenseData.type === 'fixed') {
          setFixedExpenses([...fixedExpenses, result.data]);
        } else {
          setVariableExpenses([...variableExpenses, result.data]);
        }
        setShowExpenseForm(false);
      }
    } catch (err) {
      setError('שגיאה בהוספת ההוצאה');
    }
  };

  const handleAddRevenue = async (revenueData: any) => {
    try {
      const response = await fetch('/api/revenues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...revenueData,
          businessId: businessId,
        }),
      });

      const result = await response.json();
      if (result.error) {
        setError(result.error);
      } else {
        setRevenues([result.data, ...revenues]);
        setShowRevenueForm(false);
      }
    } catch (err) {
      setError('שגיאה בהוספת ההכנסה');
    }
  };

  const handleDeleteExpense = async (expenseId: string, type: 'fixed' | 'variable') => {
    try {
      const response = await fetch(`/api/expenses?businessId=${businessId}&expenseId=${expenseId}&type=${type}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      if (result.error) {
        setError(result.error);
      } else {
        // Remove from local state
        if (type === 'fixed') {
          setFixedExpenses(fixedExpenses.filter(expense => expense.id !== expenseId));
        } else {
          setVariableExpenses(variableExpenses.filter(expense => expense.id !== expenseId));
        }
      }
    } catch (err) {
      setError('שגיאה במחיקת ההוצאה');
    }
  };

  const handleDeleteRevenue = async (revenueId: string) => {
    try {
      const response = await fetch(`/api/revenues?businessId=${businessId}&revenueId=${revenueId}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      if (result.error) {
        setError(result.error);
      } else {
        // Remove from local state
        setRevenues(revenues.filter(revenue => revenue.id !== revenueId));
      }
    } catch (err) {
      setError('שגיאה במחיקת ההכנסה');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">טוען נתוני העסק...</p>
        </div>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <p className="text-red-600 text-lg">{error || 'עסק לא נמצא'}</p>
          <button
            onClick={() => router.push('/businesses')}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            חזור לעסקים
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center mb-2">
              <button
                onClick={() => router.push('/businesses')}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium mr-4"
              >
                ← חזור לעסקים
              </button>
            </div>
            <h1 className="text-4xl font-bold text-slate-900">{business.name}</h1>
            <p className="text-slate-600 mt-1">
              {business.sector === 'FOOD' && '🍕 מזון'}
              {business.sector === 'REPAIR' && '🔧 תיקונים'}
              {business.sector === 'SALON' && '💄 יופי וטיפוח'}
              {business.sector === 'RETAIL' && '🛍️ מכירה'}
              {business.sector === 'OTHER' && '🏢 אחר'} • רווחיות מינימלית: {(business.minMargin * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="flex space-x-2 border-b border-slate-200">
            {[
              { id: 'overview', label: 'סקירה כללית', icon: '📊' },
              { id: 'expenses', label: 'הוצאות', icon: '📝' },
              { id: 'revenues', label: 'הכנסות', icon: '💰' },
              { id: 'reports', label: 'דוחות', icon: '📈' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <span className="ml-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Annual Overview */}
            {(() => {
              const currentYear = new Date().getFullYear();
              const annualData = calculateAnnualData(currentYear);
              
              return (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl shadow-soft p-6 border border-blue-200 mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-slate-900">סקירה שנתית {currentYear}</h3>
                    <div className="text-sm text-slate-600">
                      {annualData.hasRevenue ? 'נתונים מלאים' : 'אין הכנסות השנה'}
                    </div>
                  </div>
                  
                  {annualData.hasRevenue ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                      <div className="text-center">
                        <p className="text-sm text-slate-600">הכנסות ברוטו</p>
                        <p className="text-lg font-bold text-slate-900">{formatCurrency(annualData.grossRevenue)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-slate-600">הכנסות נטו</p>
                        <p className="text-lg font-bold text-slate-900">{formatCurrency(annualData.netRevenue)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-slate-600">הוצאות</p>
                        <p className="text-lg font-bold text-slate-900">{formatCurrency(annualData.totalExpenses)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-slate-600">החזרי מעמ</p>
                        <p className="text-lg font-bold text-green-600">{formatCurrency(annualData.vatRefunds)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-slate-600">רווח לפני מיסוי</p>
                        <p className={`text-lg font-bold ${annualData.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(annualData.profit)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-slate-600">רווח אחרי מיסוי</p>
                        <p className={`text-lg font-bold ${annualData.profitAfterTax >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(annualData.profitAfterTax)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          מיסוי: {formatCurrency(annualData.tax)}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-slate-500 text-lg">אין הכנסות השנה</p>
                      <p className="text-slate-400 text-sm mt-1">הוצאות לא נכללות ללא הכנסות</p>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Month Selector */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20 mb-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-slate-900">בחירת חודש</h3>
                <div className="flex items-center space-x-4">
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                  />
                  <button
                    onClick={() => setSelectedMonth(new Date().toISOString().slice(0, 7))}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                  >
                    חודש נוכחי
                  </button>
                </div>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <div className="flex items-center">
                  <div className="text-2xl text-green-600 ml-3">💰</div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">הכנסות ברוטו</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {selectedMonthRevenue > 0 ? formatCurrency(selectedMonthRevenue) : '₪ 0.00'}
                    </p>
                    {selectedMonthRevenue === 0 && (
                      <p className="text-xs text-slate-500 mt-1">אין הכנסות לחודש זה</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <div className="flex items-center">
                  <div className="text-2xl text-blue-600 ml-3">📊</div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">הכנסות נטו</p>
                    <p className="text-2xl font-bold text-slate-900">{formatCurrency(netRevenue)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <div className="flex items-center">
                  <div className="text-2xl text-red-600 ml-3">📝</div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">הוצאות</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {displayTotalExpenses > 0 ? formatCurrency(displayTotalExpenses) : '₪ 0.00'}
                    </p>
                    {displayTotalExpenses === 0 && (
                      <p className="text-xs text-slate-500 mt-1">אין הוצאות לחודש זה</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <div className="flex items-start">
                  <div className={`text-2xl ml-3 mt-1 ${displayProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {displayProfit >= 0 ? '📈' : '📉'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-600">רווח</p>
                    <p className="text-2xl font-bold text-slate-900 break-all">{formatCurrency(displayProfit)}</p>
                    <p className={`text-xs ${displayProfit >= 0 ? 'text-green-600' : 'text-red-600'} break-all`}>
                      ({Math.abs(displayProfitMargin).toFixed(1)}%{displayProfitMargin < 0 ? '-' : '+'})
                    </p>
                  </div>
                </div>
              </div>
            </div>


            {/* Recent Activity */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">הוצאות אחרונות</h3>
                <div className="space-y-3">
                  {variableExpenses
                    .filter(expense => expense && expense.id && expense.name && expense.amount !== undefined && expense.date)
                    .filter(expense => {
                      const [year, month] = selectedMonth.split('-').map(Number);
                      const expenseDate = new Date(expense.date);
                      return expenseDate.getMonth() === (month - 1) && expenseDate.getFullYear() === year;
                    })
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 5)
                    .map((expense) => (
                      <div key={expense.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0">
                        <div>
                          <p className="font-medium text-slate-900">{expense.name}</p>
                          <p className="text-sm text-slate-500">{expense.date}</p>
                        </div>
                        <p className="font-semibold text-red-600">{formatCurrency(expense.amount)}</p>
                      </div>
                    ))}
                  {variableExpenses.length === 0 && (
                    <p className="text-slate-500 text-center py-4">אין הוצאות להצגה</p>
                  )}
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">הכנסות אחרונות</h3>
                <div className="space-y-3">
                  {revenues
                    .filter(revenue => revenue && revenue.id && revenue.source && revenue.amount !== undefined && revenue.date)
                    .filter(revenue => {
                      const [year, month] = selectedMonth.split('-').map(Number);
                      const revenueDate = new Date(revenue.date);
                      return revenueDate.getMonth() === (month - 1) && revenueDate.getFullYear() === year;
                    })
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .slice(0, 5)
                    .map((revenue) => (
                      <div key={revenue.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0">
                        <div>
                          <p className="font-medium text-slate-900">{revenue.source}</p>
                          <p className="text-sm text-slate-500">{revenue.date}</p>
                        </div>
                        <p className="font-semibold text-green-600">{formatCurrency(revenue.amount)}</p>
                      </div>
                    ))}
                  {revenues.length === 0 && (
                    <p className="text-slate-500 text-center py-4">אין הכנסות להצגה</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">ניהול הוצאות</h2>
              <div className="flex items-center space-x-4">
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                />
                <button
                  onClick={() => setShowExpenseForm(!showExpenseForm)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-soft hover:shadow-medium"
                >
                  {showExpenseForm ? 'ביטול' : 'הוסף הוצאה'}
                </button>
              </div>
            </div>

            {/* טופס הוספת הוצאה */}
            {showExpenseForm && (
              <ExpenseForm
                onSubmit={handleAddExpense}
                onCancel={() => setShowExpenseForm(false)}
              />
            )}

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">הוצאות קבועות</h3>
                <div className="space-y-3">
                  {fixedExpenses
                    .filter(expense => expense && expense.id && expense.name && expense.amount !== undefined)
                    .map((expense) => (
                      <div key={expense.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0">
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{expense.name}</p>
                          <p className="text-sm text-slate-500">
                            {expense.frequency === 'MONTHLY' ? 'חודשי' : 'שנתי'}
                          </p>
                        </div>
                        <div className="flex items-center space-x-3">
                        <p className="font-semibold text-slate-900">{formatCurrency(expense.amount)}</p>
                          <button
                            onClick={() => handleDeleteExpense(expense.id, 'fixed')}
                            className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors"
                            title="מחק הוצאה"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  {fixedExpenses.length === 0 && (
                    <p className="text-slate-500 text-center py-4">אין הוצאות קבועות</p>
                  )}
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">הוצאות משתנות</h3>
                <div className="space-y-3">
                  {variableExpenses
                    .filter(expense => expense && expense.id && expense.name && expense.amount !== undefined && expense.date)
                    .filter(expense => {
                      const [year, month] = selectedMonth.split('-').map(Number);
                      const expenseDate = new Date(expense.date);
                      return expenseDate.getMonth() === (month - 1) && expenseDate.getFullYear() === year;
                    })
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((expense) => (
                      <div key={expense.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0">
                        <div className="flex-1">
                          <p className="font-medium text-slate-900">{expense.name}</p>
                          <p className="text-sm text-slate-500">{expense.date}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                        <p className="font-semibold text-slate-900">{formatCurrency(expense.amount)}</p>
                          <button
                            onClick={() => handleDeleteExpense(expense.id, 'variable')}
                            className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors"
                            title="מחק הוצאה"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  {variableExpenses.length === 0 && (
                    <p className="text-slate-500 text-center py-4">אין הוצאות משתנות</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'revenues' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">ניהול הכנסות</h2>
              <div className="flex items-center space-x-4">
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                />
                <button
                  onClick={() => setShowRevenueForm(!showRevenueForm)}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-soft hover:shadow-medium"
                >
                  {showRevenueForm ? 'ביטול' : 'הוסף הכנסה'}
                </button>
              </div>
            </div>

            {/* טופס הוספת הכנסה */}
            {showRevenueForm && (
              <RevenueForm
                onSubmit={handleAddRevenue}
                onCancel={() => setShowRevenueForm(false)}
              />
            )}

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">רשימת הכנסות</h3>
              <div className="space-y-3">
                {revenues
                  .filter(revenue => revenue && revenue.id && revenue.source && revenue.amount !== undefined && revenue.date)
                  .filter(revenue => {
                    const [year, month] = selectedMonth.split('-').map(Number);
                    const revenueDate = new Date(revenue.date);
                    return revenueDate.getMonth() === (month - 1) && revenueDate.getFullYear() === year;
                  })
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((revenue) => (
                    <div key={revenue.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0">
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">{revenue.source}</p>
                        <p className="text-sm text-slate-500">{revenue.date}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                      <div className="text-left">
                        <p className="font-semibold text-green-600">{formatCurrency(revenue.amount)}</p>
                        <p className="text-xs text-slate-500">
                          נטו: {formatCurrency(calculateNetCost(revenue.amount))}
                        </p>
                        </div>
                        <button
                          onClick={() => handleDeleteRevenue(revenue.id)}
                          className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition-colors"
                          title="מחק הכנסה"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                {revenues.length === 0 && (
                  <p className="text-slate-500 text-center py-4">אין הכנסות</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-900">דוחות כספיים</h2>
            </div>

            {/* Report Period Selector */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium text-slate-700">תקופה:</label>
                  <select
                    value={reportPeriod}
                    onChange={(e) => setReportPeriod(e.target.value as any)}
                    className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                  >
                    <option value="monthly">חודשי</option>
                    <option value="quarterly">רבעוני</option>
                    <option value="semi-annual">חצי שנתי</option>
                    <option value="annual">שנתי</option>
                  </select>
                </div>
                
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium text-slate-700">שנה:</label>
                  <select
                    value={reportYear}
                    onChange={(e) => setReportYear(Number(e.target.value))}
                    className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                  >
                    {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Monthly Breakdown */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">
                פירוט חודשי - {reportPeriod === 'monthly' ? 'חודשי' : 
                                 reportPeriod === 'quarterly' ? 'רבעוני' :
                                 reportPeriod === 'semi-annual' ? 'חצי שנתי' : 'שנתי'} {reportYear}
              </h3>
              
              <div className="grid gap-4">
                {getMonthsInPeriod(reportPeriod, reportYear).map(({ year, month, name }) => {
                  const monthData = calculateMonthData(year, month);
                  return (
                    <div key={`${year}-${month}`} className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-lg font-semibold text-slate-900">{name} {year}</h4>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                          monthData.profit >= 0 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {formatCurrency(monthData.profit)}
                        </div>
                      </div>
                      
                      {monthData.hasRevenue ? (
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                          <div className="text-center">
                            <p className="text-sm text-slate-600">הכנסות ברוטו</p>
                            <p className="text-lg font-semibold text-slate-900">{formatCurrency(monthData.grossRevenue)}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-slate-600">הכנסות נטו</p>
                            <p className="text-lg font-semibold text-slate-900">{formatCurrency(monthData.netRevenue)}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-slate-600">הוצאות</p>
                            <p className="text-lg font-semibold text-slate-900">{formatCurrency(monthData.totalExpenses)}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-slate-600">החזרי מעמ</p>
                            <p className="text-lg font-semibold text-green-600">{formatCurrency(monthData.vatRefunds)}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-slate-600">רווחיות</p>
                            <p className={`text-lg font-semibold ${monthData.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {monthData.profitMargin.toFixed(1)}%
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <p className="text-slate-500 text-lg">אין הכנסות לחודש זה</p>
                          <p className="text-slate-400 text-sm mt-1">הוצאות לא נכללות ללא הכנסות</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Summary Cards */}
            {(() => {
              const months = getMonthsInPeriod(reportPeriod, reportYear);
              const monthsWithRevenue = months.filter(({ year, month }) => {
                const monthData = calculateMonthData(year, month);
                return monthData.hasRevenue;
              });
              
              const totalData = monthsWithRevenue.reduce((acc, { year, month }) => {
                const monthData = calculateMonthData(year, month);
                return {
                  grossRevenue: acc.grossRevenue + monthData.grossRevenue,
                  netRevenue: acc.netRevenue + monthData.netRevenue,
                  totalExpenses: acc.totalExpenses + monthData.totalExpenses,
                  vatAmount: acc.vatAmount + monthData.vatAmount,
                  vatRefunds: acc.vatRefunds + monthData.vatRefunds,
                  profit: acc.profit + monthData.profit
                };
              }, { grossRevenue: 0, netRevenue: 0, totalExpenses: 0, vatAmount: 0, vatRefunds: 0, profit: 0 });
              
              const avgProfitMargin = totalData.netRevenue > 0 ? (totalData.profit / totalData.netRevenue) * 100 : 0;
              
              return (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                    <p className="text-sm text-blue-800">
                      <strong>סיכום תקופה:</strong> {monthsWithRevenue.length} חודשים עם הכנסות מתוך {months.length} חודשים בתקופה
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-6">
                    <>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <div className="flex items-center">
                  <div className="text-2xl text-green-600 ml-3">💰</div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">הכנסות ברוטו</p>
                          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalData.grossRevenue)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <div className="flex items-center">
                  <div className="text-2xl text-blue-600 ml-3">📊</div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">הכנסות נטו</p>
                          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalData.netRevenue)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <div className="flex items-center">
                  <div className="text-2xl text-orange-600 ml-3">🏛️</div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">מע"מ לתשלום</p>
                          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalData.vatAmount)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                <div className="flex items-center">
                        <div className="text-2xl text-emerald-600 ml-3">💚</div>
                  <div>
                          <p className="text-sm font-medium text-slate-600">החזרי מעמ</p>
                          <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalData.vatRefunds)}</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
                      <div className="flex items-start">
                        <div className={`text-2xl ml-3 mt-1 ${totalData.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {totalData.profit >= 0 ? '📈' : '📉'}
                        </div>
                        <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-600">רווח נטו</p>
                          <p className="text-2xl font-bold text-slate-900 break-all">{formatCurrency(totalData.profit)}</p>
                          <p className={`text-xs ${totalData.profit >= 0 ? 'text-green-600' : 'text-red-600'} break-all`}>
                            ({Math.abs(avgProfitMargin).toFixed(1)}%{avgProfitMargin < 0 ? '-' : '+'})
                          </p>
                  </div>
                </div>
              </div>
                    </>
            </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
