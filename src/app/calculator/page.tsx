import ProductCalculator from '@/components/ProductCalculator';

export default function CalculatorPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <a 
                href="/businesses" 
                className="text-blue-600 hover:text-blue-700 text-sm font-medium mr-4"
              >
                ← חזור לעסקים
              </a>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              מחשבון מוצרים
            </h1>
            <p className="text-gray-600">
              חישוב מחיר מכירה עם מע"מ 18% ורווחיות מינימלית
            </p>
          </div>
          
          <ProductCalculator />
          
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-3">
              איך זה עובד?
            </h3>
            <ul className="text-blue-700 space-y-2 text-sm">
              <li>• הזן את עלות המוצר (עם או בלי מע"מ)</li>
              <li>• הגדר את אחוז הרווחיות המינימלי הרצוי</li>
              <li>• המערכת תחשב אוטומטית את המחיר המינימלי למכירה</li>
              <li>• אם תזין מחיר מכירה, תקבל חישוב רווחיות בפועל</li>
              <li>• כל החישובים כוללים מע"מ 18% לפי החוק הישראלי</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
