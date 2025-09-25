import {
  calculateNetCost,
  calculateGrossCost,
  calculateMinPrice,
  calculateMinPriceWithVAT,
  calculateProfit,
  calculateMargin,
  calculateIncomeTax,
  calculateNationalInsurance,
} from '../calculations';

describe('VAT Calculations', () => {
  test('calculateNetCost should remove VAT correctly', () => {
    expect(calculateNetCost(118)).toBe(100);
    expect(calculateNetCost(236)).toBe(200);
  });

  test('calculateGrossCost should add VAT correctly', () => {
    expect(calculateGrossCost(100)).toBe(118);
    expect(calculateGrossCost(200)).toBe(236);
  });
});

describe('Price Calculations', () => {
  test('calculateMinPrice should calculate minimum price with margin', () => {
    expect(calculateMinPrice(100, 30)).toBe(130);
    expect(calculateMinPrice(100, 50)).toBe(150);
  });

  test('calculateMinPriceWithVAT should include VAT', () => {
    expect(calculateMinPriceWithVAT(100, 30)).toBe(153.4);
    expect(calculateMinPriceWithVAT(100, 50)).toBe(177);
  });

  test('calculateProfit should calculate profit correctly', () => {
    expect(calculateProfit(130, 100)).toBe(30);
    expect(calculateProfit(150, 100)).toBe(50);
  });

  test('calculateMargin should calculate margin percentage', () => {
    expect(calculateMargin(130, 100)).toBeCloseTo(23.08, 2);
    expect(calculateMargin(150, 100)).toBeCloseTo(33.33, 2);
  });
});

describe('Tax Calculations', () => {
  test('calculateIncomeTax should calculate Israeli income tax correctly', () => {
    // Test first bracket (0-8160)
    expect(calculateIncomeTax(5000)).toBe(500);
    
    // Test second bracket (8160-11640)
    expect(calculateIncomeTax(10000)).toBe(1074); // Actual calculated value
    
    // Test higher bracket
    expect(calculateIncomeTax(50000)).toBeGreaterThan(10000);
  });

  test('calculateNationalInsurance should calculate minimum contribution', () => {
    const result = calculateNationalInsurance(10000);
    expect(result).toBeGreaterThanOrEqual(472 * 12); // Minimum contribution
  });

  test('calculateNationalInsurance should calculate based on income for higher amounts', () => {
    const result = calculateNationalInsurance(100000);
    expect(result).toBeGreaterThanOrEqual(472 * 12);
  });
});

describe('Edge Cases', () => {
  test('should handle zero values', () => {
    expect(calculateNetCost(0)).toBe(0);
    expect(calculateGrossCost(0)).toBe(0);
    expect(calculateMinPrice(0, 30)).toBe(0);
    expect(calculateProfit(0, 0)).toBe(0);
    expect(calculateMargin(0, 100)).toBe(0);
  });

  test('should handle negative values gracefully', () => {
    expect(calculateIncomeTax(-1000)).toBe(0);
    expect(calculateNationalInsurance(-1000)).toBe(0);
  });
});
