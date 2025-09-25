// Application types

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Business {
  id: string;
  ownerId: string;
  name: string;
  sector: Sector;
  minMargin: number; // Decimal percentage (0.3 = 30%)
  createdAt: Date;
}

export interface FixedExpense {
  id: string;
  businessId: string;
  name: string;
  amount: number;
  frequency: Frequency;
  createdAt: Date;
}

export interface VariableExpense {
  id: string;
  businessId: string;
  name: string;
  amount: number;
  date: Date;
}

export interface Revenue {
  id: string;
  businessId: string;
  amount: number;
  source: string;
  date: Date;
}

export enum Sector {
  FOOD = 'FOOD',
  REPAIR = 'REPAIR',
  SALON = 'SALON',
  RETAIL = 'RETAIL',
  OTHER = 'OTHER'
}

export enum Frequency {
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY'
}

export interface ProductCalculatorInputs {
  cost: number;
  includesVAT: boolean;
  salePrice?: number;
  minMargin: number; // Percentage (30 = 30%)
}

export interface ProductCalculatorResult {
  costNet: number;
  costGross: number;
  saleNet: number;
  saleGross: number;
  profit: number;
  margin: number; // Percentage
  minPriceNet: number;
  minPriceGross: number;
}

export interface MonthlyReport {
  month: Date;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  fixedExpenses: number;
  variableExpenses: number;
}

export interface YearlyReport {
  year: number;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  incomeTax: number;
  nationalInsurance: number;
  netAfterTax: number;
  monthlyReports: MonthlyReport[];
}

export interface DashboardData {
  currentMonth: MonthlyReport;
  recentExpenses: VariableExpense[];
  recentRevenues: Revenue[];
  monthlyTrends: {
    month: string;
    revenue: number;
    expenses: number;
    profit: number;
  }[];
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface BusinessFormData {
  name: string;
  sector: Sector;
  minMargin: number;
}

export interface ExpenseFormData {
  name: string;
  amount: number;
  frequency?: Frequency;
  date?: Date;
}

export interface RevenueFormData {
  amount: number;
  source: string;
  date: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Chart data types
export interface ChartDataPoint {
  name: string;
  value: number;
  color?: string;
}

export interface TimeSeriesDataPoint {
  date: string;
  revenue: number;
  expenses: number;
  profit: number;
}

// Form validation types
export interface FormErrors {
  [key: string]: string | undefined;
}

export interface ValidationRule {
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | undefined;
}
