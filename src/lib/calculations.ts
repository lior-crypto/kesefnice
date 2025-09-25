// VAT and business calculations utilities

export const VAT_RATE = 0.18;

/**
 * Calculate net cost from gross cost (removing VAT)
 */
export function calculateNetCost(grossCost: number): number {
  return grossCost / (1 + VAT_RATE);
}

/**
 * Calculate gross cost from net cost (adding VAT)
 */
export function calculateGrossCost(netCost: number): number {
  return netCost * (1 + VAT_RATE);
}

/**
 * Calculate minimum selling price based on cost and margin
 */
export function calculateMinPrice(costNet: number, marginPercent: number): number {
  return costNet * (1 + marginPercent / 100);
}

/**
 * Calculate minimum selling price with VAT
 */
export function calculateMinPriceWithVAT(costNet: number, marginPercent: number): number {
  const minPriceNet = calculateMinPrice(costNet, marginPercent);
  return calculateGrossCost(minPriceNet);
}

/**
 * Calculate profit from selling price and cost
 */
export function calculateProfit(salePriceNet: number, costNet: number): number {
  return salePriceNet - costNet;
}

/**
 * Calculate margin percentage
 */
export function calculateMargin(salePriceNet: number, costNet: number): number {
  if (salePriceNet <= 0) return 0;
  return ((salePriceNet - costNet) / salePriceNet) * 100;
}

/**
 * Format currency for Israeli Shekel
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
  }).format(amount);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number): string {
  return `${value.toFixed(2)}%`;
}

/**
 * Calculate monthly fixed expenses
 */
export function calculateMonthlyFixedExpenses(fixedExpenses: Array<{
  amount: number;
  frequency: 'MONTHLY' | 'YEARLY';
}>): number {
  return fixedExpenses.reduce((total, expense) => {
    return total + (expense.frequency === 'MONTHLY' ? expense.amount : expense.amount / 12);
  }, 0);
}

/**
 * Calculate total expenses for a month
 */
export function calculateMonthlyExpenses(
  fixedExpenses: Array<{
    amount: number;
    frequency: 'MONTHLY' | 'YEARLY';
  }>,
  variableExpenses: Array<{
    amount: number;
    date: Date;
  }>,
  targetMonth: Date
): number {
  const monthlyFixed = calculateMonthlyFixedExpenses(fixedExpenses);
  
  const monthlyVariable = variableExpenses
    .filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getMonth() === targetMonth.getMonth() && 
             expenseDate.getFullYear() === targetMonth.getFullYear();
    })
    .reduce((total, expense) => total + expense.amount, 0);
  
  return monthlyFixed + monthlyVariable;
}

/**
 * Calculate total revenue for a month
 */
export function calculateMonthlyRevenue(
  revenues: Array<{
    amount: number;
    date: Date;
  }>,
  targetMonth: Date
): number {
  return revenues
    .filter(revenue => {
      const revenueDate = new Date(revenue.date);
      return revenueDate.getMonth() === targetMonth.getMonth() && 
             revenueDate.getFullYear() === targetMonth.getFullYear();
    })
    .reduce((total, revenue) => total + revenue.amount, 0);
}

/**
 * Calculate net profit for a month
 */
export function calculateMonthlyNetProfit(
  revenues: Array<{ amount: number; date: Date }>,
  fixedExpenses: Array<{ amount: number; frequency: 'MONTHLY' | 'YEARLY' }>,
  variableExpenses: Array<{ amount: number; date: Date }>,
  targetMonth: Date
): number {
  const totalRevenue = calculateMonthlyRevenue(revenues, targetMonth);
  const totalExpenses = calculateMonthlyExpenses(fixedExpenses, variableExpenses, targetMonth);
  return totalRevenue - totalExpenses;
}

/**
 * Calculate Israeli income tax based on brackets (2024)
 */
export function calculateIncomeTax(annualIncome: number): number {
  if (annualIncome <= 0) return 0;
  
  const brackets = [
    { min: 0, max: 8160, rate: 0.10 },
    { min: 8160, max: 11640, rate: 0.14 },
    { min: 11640, max: 18840, rate: 0.20 },
    { min: 18840, max: 42000, rate: 0.31 },
    { min: 42000, max: 54000, rate: 0.35 },
    { min: 54000, max: 173160, rate: 0.47 },
    { min: 173160, max: Infinity, rate: 0.50 }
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
}

/**
 * Calculate National Insurance (Bituach Leumi) for self-employed
 */
export function calculateNationalInsurance(annualIncome: number): number {
  if (annualIncome <= 0) return 0;
  
  // Minimum contribution
  const minContribution = 12 * 472; // 472 NIS per month minimum
  
  // 4.35% of income up to 60% of average wage
  const averageWage = 12000; // Approximate average wage in Israel
  const maxContributionBase = averageWage * 0.6 * 12;
  const contributionRate = 0.0435;
  
  const calculatedContribution = Math.min(annualIncome, maxContributionBase) * contributionRate;
  
  return Math.max(minContribution, Math.round(calculatedContribution));
}
