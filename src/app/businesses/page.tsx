'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { formatCurrency } from '@/lib/calculations';

interface Business {
  id: string;
  name: string;
  sector: string;
  minMargin: number;
  createdAt: Date;
}


export default function BusinessesPage() {
  const { data: session } = useSession();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBusinessName, setNewBusinessName] = useState('');
  const [newBusinessSector, setNewBusinessSector] = useState('OTHER');
  const [newBusinessMargin, setNewBusinessMargin] = useState(30);
  const [isAdding, setIsAdding] = useState(false);

  // טעינת רשימת עסקים
  useEffect(() => {
    const fetchBusinesses = async () => {
      if (!session?.user?.id) return;
      
      try {
        setLoading(true);
        const response = await fetch('/api/businesses');
        const result = await response.json();
        
        if (result.error) {
          setError(result.error);
        } else {
          setBusinesses(result.data || []);
        }
      } catch (err) {
        setError('שגיאה בטעינת העסקים');
        console.error('Businesses fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBusinesses();
  }, [session]);

  const handleAddBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBusinessName.trim()) return;

    try {
      setIsAdding(true);
      const response = await fetch('/api/businesses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newBusinessName.trim(),
          sector: newBusinessSector,
          minMargin: newBusinessMargin / 100,
        }),
      });

      const result = await response.json();
      
      if (result.error) {
        setError(result.error);
      } else {
        setBusinesses([result.data, ...businesses]);
        setNewBusinessName('');
        setNewBusinessSector('OTHER');
        setNewBusinessMargin(30);
        setShowAddForm(false);
      }
    } catch (err) {
      setError('שגיאה ביצירת עסק חדש');
      console.error('Add business error:', err);
    } finally {
      setIsAdding(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">טוען עסקים...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <p className="text-red-600 text-lg">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">העסקים שלי</h1>
              <p className="text-slate-600">בחר עסק כדי לראות את כל הנתונים שלו</p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 shadow-soft hover:shadow-medium"
            >
              {showAddForm ? 'ביטול' : '+ עסק חדש'}
            </button>
          </div>
        </div>

        {/* טופס יצירת עסק חדש */}
        {showAddForm && (
          <div className="mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20">
              <h2 className="text-xl font-bold text-slate-900 mb-4">יצירת עסק חדש</h2>
              <form onSubmit={handleAddBusiness} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    שם העסק
                  </label>
                  <input
                    type="text"
                    value={newBusinessName}
                    onChange={(e) => setNewBusinessName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                    placeholder="הכנס שם עסק"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    סקטור
                  </label>
                  <select
                    value={newBusinessSector}
                    onChange={(e) => setNewBusinessSector(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                  >
                    <option value="OTHER">אחר</option>
                    <option value="FOOD">מזון</option>
                    <option value="REPAIR">תיקונים</option>
                    <option value="SALON">יופי וטיפוח</option>
                    <option value="RETAIL">מכירה</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    רווחיות מינימלית (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newBusinessMargin}
                    onChange={(e) => setNewBusinessMargin(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                    placeholder="30"
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    type="submit"
                    disabled={isAdding || !newBusinessName.trim()}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50"
                  >
                    {isAdding ? 'יוצר...' : 'צור עסק'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="bg-slate-500 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                  >
                    ביטול
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* רשימת עסקים */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {businesses.map((business) => (
            <div
              key={business.id}
              className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-6 border border-white/20 transition-all duration-200 hover:shadow-medium hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="text-2xl">
                  {business.sector === 'FOOD' && '🍕'}
                  {business.sector === 'REPAIR' && '🔧'}
                  {business.sector === 'SALON' && '💄'}
                  {business.sector === 'RETAIL' && '🛍️'}
                  {business.sector === 'OTHER' && '🏢'}
                </div>
                <div className="text-sm text-slate-500">
                  {business.sector === 'FOOD' && 'מזון'}
                  {business.sector === 'REPAIR' && 'תיקונים'}
                  {business.sector === 'SALON' && 'יופי וטיפוח'}
                  {business.sector === 'RETAIL' && 'מכירה'}
                  {business.sector === 'OTHER' && 'אחר'}
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{business.name}</h3>
              <p className="text-sm text-slate-600 mb-4">
                רווחיות מינימלית: {(business.minMargin * 100).toFixed(1)}%
              </p>
              <button
                onClick={() => window.location.href = `/business/${business.id}`}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-soft hover:shadow-medium"
              >
                פתח דשבורד
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
