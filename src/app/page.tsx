'use client';

import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

      useEffect(() => {
        if (status === 'loading') return; // Still loading

        if (session) {
          // User is authenticated, redirect to businesses
          router.push('/businesses');
        }
      }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">טוען...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full mb-6 animate-bounce-soft">
            <span className="text-3xl">💼</span>
          </div>
          <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-6">
            NettoBiz
          </h1>
          <p className="text-2xl text-slate-700 mb-4 font-medium">
            מערכת ניהול כסף חכם לעסקים קטנים בישראל
          </p>
          <p className="text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            חישוב רווחיות אוטומטי, ניהול הוצאות והכנסות, דוחות מס שנתיים, ומחשבון מוצרים עם מע"מ 18%
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-8 hover:shadow-medium transition-all duration-300 hover:-translate-y-1 border border-white/20">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-2xl text-white mb-6">
              📊
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">ניהול הוצאות</h3>
            <p className="text-slate-600 leading-relaxed">
              הוצאות קבועות ומשתנות עם סיכום חודשי אוטומטי
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-8 hover:shadow-medium transition-all duration-300 hover:-translate-y-1 border border-white/20">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center text-2xl text-white mb-6">
              💰
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">מעקב הכנסות</h3>
            <p className="text-slate-600 leading-relaxed">
              רישום הכנסות וגרפים אינטראקטיביים
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-8 hover:shadow-medium transition-all duration-300 hover:-translate-y-1 border border-white/20">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center text-2xl text-white mb-6">
              🧮
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">מחשבון מוצרים</h3>
            <p className="text-slate-600 leading-relaxed">
              חישוב מחיר מכירה עם מע"מ ורווחיות מינימלית
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-8 hover:shadow-medium transition-all duration-300 hover:-translate-y-1 border border-white/20">
            <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center text-2xl text-white mb-6">
              📈
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">דוחות מתקדמים</h3>
            <p className="text-slate-600 leading-relaxed">
              דוחות חודשיים ושנתיים עם חישוב מס אוטומטי
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-8 hover:shadow-medium transition-all duration-300 hover:-translate-y-1 border border-white/20">
            <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center text-2xl text-white mb-6">
              🏢
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">ניהול עסקים</h3>
            <p className="text-slate-600 leading-relaxed">
              הגדרת עסקים לפי סקטורים ואחוזי רווחיות
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-8 hover:shadow-medium transition-all duration-300 hover:-translate-y-1 border border-white/20">
            <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 rounded-xl flex items-center justify-center text-2xl text-white mb-6">
              🔒
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">אבטחה מלאה</h3>
            <p className="text-slate-600 leading-relaxed">
              התחברות מאובטחת עם Google או אימייל
            </p>
          </div>
        </div>

            <div className="text-center space-x-6">
              <a
                href="/auth/signup"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-10 rounded-2xl text-lg transition-all duration-300 inline-block shadow-medium hover:shadow-strong hover:-translate-y-1"
              >
                התחל עכשיו
              </a>
              <a
                href="/businesses"
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-4 px-10 rounded-2xl text-lg transition-all duration-300 inline-block shadow-medium hover:shadow-strong hover:-translate-y-1"
              >
                העסקים שלי
              </a>
            </div>
      </div>
    </div>
  );
}
