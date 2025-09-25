'use client';

import { useState, useEffect } from 'react';

interface CalculatorResult {
  costNet: number;
  costGross: number;
  saleNet: number;
  saleGross: number;
  profit: number;
  margin: number;
  minPriceNet: number;
  minPriceGross: number;
}

const VAT_RATE = 0.18;

export default function ProductCalculator() {
  const [cost, setCost] = useState<string>('');
  const [includesVAT, setIncludesVAT] = useState<boolean>(false);
  const [salePrice, setSalePrice] = useState<string>('');
  const [minMargin, setMinMargin] = useState<string>('30');
  const [result, setResult] = useState<CalculatorResult | null>(null);

  const calculate = () => {
    const costValue = parseFloat(cost) || 0;
    const saleValue = parseFloat(salePrice) || 0;
    const minMarginValue = (parseFloat(minMargin) || 0) / 100;

    if (costValue <= 0) {
      setResult(null);
      return;
    }

    // Calculate cost net and gross
    const costNet = includesVAT ? costValue / (1 + VAT_RATE) : costValue;
    const costGross = costNet * (1 + VAT_RATE);

    // Calculate sale net and gross
    const saleNet = saleValue > 0 ? saleValue / (1 + VAT_RATE) : 0;
    const saleGross = saleValue;

    // Calculate profit and margin
    const profit = saleNet > 0 ? saleNet - costNet : 0;
    const margin = saleNet > 0 ? profit / saleNet : 0;

    // Calculate minimum prices
    const minPriceNet = costNet * (1 + minMarginValue);
    const minPriceGross = minPriceNet * (1 + VAT_RATE);

    setResult({
      costNet: Math.round(costNet * 100) / 100,
      costGross: Math.round(costGross * 100) / 100,
      saleNet: Math.round(saleNet * 100) / 100,
      saleGross: Math.round(saleGross * 100) / 100,
      profit: Math.round(profit * 100) / 100,
      margin: Math.round(margin * 10000) / 100, // Convert to percentage
      minPriceNet: Math.round(minPriceNet * 100) / 100,
      minPriceGross: Math.round(minPriceGross * 100) / 100,
    });
  };

  useEffect(() => {
    calculate();
  }, [cost, includesVAT, salePrice, minMargin]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6 text-center">מחשבון מוצרים</h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              עלות מוצר (₪)
            </label>
            <input
              type="number"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-900"
              placeholder="הזן עלות מוצר"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="includesVAT"
              checked={includesVAT}
              onChange={(e) => setIncludesVAT(e.target.checked)}
              className="ml-2 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="includesVAT" className="text-sm font-medium text-gray-700">
              המחיר כולל מע"מ
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              מחיר מכירה (כולל מע"מ) - אופציונלי
            </label>
            <input
              type="number"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-900"
              placeholder="הזן מחיר מכירה"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              אחוז רווחיות מינימום (%)
            </label>
            <input
              type="number"
              value={minMargin}
              onChange={(e) => setMinMargin(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-900"
              placeholder="30"
            />
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          {result ? (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">תוצאות החישוב</h3>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-gray-50 p-3 rounded">
                  <div className="text-gray-600">עלות נטו</div>
                  <div className="font-semibold">{formatCurrency(result.costNet)}</div>
                </div>
                
                <div className="bg-gray-50 p-3 rounded">
                  <div className="text-gray-600">עלות ברוטו</div>
                  <div className="font-semibold">{formatCurrency(result.costGross)}</div>
                </div>

                {result.saleNet > 0 && (
                  <>
                    <div className="bg-blue-50 p-3 rounded">
                      <div className="text-gray-600">מחיר מכירה נטו</div>
                      <div className="font-semibold">{formatCurrency(result.saleNet)}</div>
                    </div>
                    
                    <div className="bg-blue-50 p-3 rounded">
                      <div className="text-gray-600">מחיר מכירה ברוטו</div>
                      <div className="font-semibold">{formatCurrency(result.saleGross)}</div>
                    </div>

                    <div className="bg-green-50 p-3 rounded">
                      <div className="text-gray-600">רווח נטו</div>
                      <div className="font-semibold text-green-600">{formatCurrency(result.profit)}</div>
                    </div>
                    
                    <div className="bg-green-50 p-3 rounded">
                      <div className="text-gray-600">אחוז רווח</div>
                      <div className={`font-semibold ${result.margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {result.margin}%
                      </div>
                    </div>
                  </>
                )}

                <div className="bg-yellow-50 p-3 rounded col-span-2">
                  <div className="text-gray-600">מחיר מינימום נטו</div>
                  <div className="font-semibold">{formatCurrency(result.minPriceNet)}</div>
                </div>
                
                <div className="bg-yellow-50 p-3 rounded col-span-2">
                  <div className="text-gray-600">מחיר מינימום ברוטו</div>
                  <div className="font-semibold">{formatCurrency(result.minPriceGross)}</div>
                </div>
              </div>

              {result.saleNet > 0 && result.margin < (parseFloat(minMargin) || 0) && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <div className="text-red-800 text-sm">
                    ⚠️ הרווחיות בפועל ({result.margin}%) נמוכה מהמינימום הנדרש ({minMargin}%)
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              הזן עלות מוצר כדי לראות את התוצאות
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
