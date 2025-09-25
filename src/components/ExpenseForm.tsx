'use client';

import { useState } from 'react';

interface ExpenseFormProps {
  onSubmit: (expense: any) => void;
  onCancel: () => void;
}

export default function ExpenseForm({ onSubmit, onCancel }: ExpenseFormProps) {
  const [expenseType, setExpenseType] = useState<'fixed' | 'variable'>('fixed');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) {
      newErrors.name = 'שם ההוצאה נדרש';
    }

    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'סכום תקין נדרש';
    }

    if (expenseType === 'variable' && !date) {
      newErrors.date = 'תאריך נדרש';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const expenseData = {
      type: expenseType,
      name: name.trim(),
      amount: parseFloat(amount),
      ...(expenseType === 'fixed' ? { frequency } : { date }),
    };

    onSubmit(expenseData);
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">הוסף הוצאה</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* סוג הוצאה */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            סוג הוצאה
          </label>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => setExpenseType('fixed')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                expenseType === 'fixed'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              הוצאה קבועה
            </button>
            <button
              type="button"
              onClick={() => setExpenseType('variable')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                expenseType === 'variable'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              הוצאה משתנה
            </button>
          </div>
        </div>

        {/* שם ההוצאה */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            שם ההוצאה
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 ${
              errors.name ? 'border-red-500' : 'border-slate-300'
            }`}
            placeholder="למשל: שכירות, חשמל, חומרי גלם"
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        {/* סכום */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            סכום (₪)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            step="0.01"
            min="0"
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 ${
              errors.amount ? 'border-red-500' : 'border-slate-300'
            }`}
            placeholder="0.00"
          />
          {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
        </div>

        {/* תדירות (למקרה של הוצאה קבועה) */}
        {expenseType === 'fixed' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              תדירות
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as 'MONTHLY' | 'YEARLY')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
            >
              <option value="MONTHLY">חודשי</option>
              <option value="YEARLY">שנתי</option>
            </select>
          </div>
        )}

        {/* תאריך (למקרה של הוצאה משתנה) */}
        {expenseType === 'variable' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              תאריך
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 ${
                errors.date ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
          </div>
        )}

        {/* כפתורים */}
        <div className="flex space-x-2">
          <button
            type="submit"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
          >
            הוסף הוצאה
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-slate-500 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
          >
            ביטול
          </button>
        </div>
      </form>
    </div>
  );
}
