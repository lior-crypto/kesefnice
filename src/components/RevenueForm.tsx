'use client';

import { useState } from 'react';

interface RevenueFormProps {
  onSubmit: (revenue: any) => void;
  onCancel: () => void;
}

export default function RevenueForm({ onSubmit, onCancel }: RevenueFormProps) {
  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!source.trim()) {
      newErrors.source = 'מקור ההכנסה נדרש';
    }

    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'סכום תקין נדרש';
    }

    if (!date) {
      newErrors.date = 'תאריך נדרש';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const revenueData = {
      source: source.trim(),
      amount: parseFloat(amount),
      date,
    };

    onSubmit(revenueData);
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">הוסף הכנסה</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* מקור ההכנסה */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            מקור ההכנסה
          </label>
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 ${
              errors.source ? 'border-red-500' : 'border-slate-300'
            }`}
            placeholder="למשל: מכירת מוצר, שירות ייעוץ, עמלה"
          />
          {errors.source && <p className="text-red-500 text-xs mt-1">{errors.source}</p>}
        </div>

        {/* סכום */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            סכום כולל מע"מ (₪)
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
          <p className="text-xs text-slate-500 mt-1">הזן את הסכום כולל מע"מ</p>
        </div>

        {/* תאריך */}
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

        {/* כפתורים */}
        <div className="flex space-x-2">
          <button
            type="submit"
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
          >
            הוסף הכנסה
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
