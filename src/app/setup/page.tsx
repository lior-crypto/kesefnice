'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Sector } from '@/types';

export default function SetupPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    sector: Sector.OTHER,
    minMargin: 30,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setErrors({ name: 'שם העסק הוא חובה' });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/businesses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          sector: formData.sector,
          minMargin: formData.minMargin / 100, // Convert to decimal
        }),
      });

      const data = await response.json();

      if (data.error) {
        setErrors({ general: data.error });
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      setErrors({ general: 'שגיאה ביצירת העסק. נסה שוב.' });
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">נדרשת התחברות</h1>
          <p className="text-gray-600 mb-4">אנא התחבר כדי להמשיך</p>
          <a
            href="/auth/signin"
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md"
          >
            התחבר
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            הגדרת העסק שלך
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            בואו נתחיל בהגדרת העסק הראשון שלך
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="bg-white py-8 px-6 shadow rounded-lg">
            {errors.general && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{errors.general}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  שם העסק
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 ${
                    errors.name ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="הזן את שם העסק"
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  סקטור עסקי
                </label>
                <select
                  value={formData.sector}
                  onChange={(e) => setFormData({ ...formData, sector: e.target.value as Sector })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value={Sector.FOOD}>מזון ומסעדנות</option>
                  <option value={Sector.REPAIR}>תיקונים ושירותים</option>
                  <option value={Sector.SALON}>יופי וטיפוח</option>
                  <option value={Sector.RETAIL}>מכירה קמעונאית</option>
                  <option value={Sector.OTHER}>אחר</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  אחוז רווחיות מינימלי (%)
                </label>
                <input
                  type="number"
                  value={formData.minMargin}
                  onChange={(e) => setFormData({ ...formData, minMargin: parseInt(e.target.value) || 0 })}
                  min="0"
                  max="100"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="30"
                />
                <p className="mt-1 text-xs text-gray-500">
                  אחוז הרווחיות המינימלי שתדרוש על כל מוצר או שירות
                </p>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
              >
                {loading ? 'יוצר עסק...' : 'צור עסק'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
