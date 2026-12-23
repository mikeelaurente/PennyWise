import { formatCurrency, parseCurrency } from '../format';

describe('formatCurrency', () => {
  it('should format positive amounts correctly', () => {
    expect(formatCurrency(123456)).toBe('₱1,234.56');
    expect(formatCurrency(100)).toBe('₱1.00');
    expect(formatCurrency(50000)).toBe('₱500.00');
  });

  it('should format zero correctly', () => {
    expect(formatCurrency(0)).toBe('₱0.00');
  });

  it('should format negative amounts with minus sign', () => {
    expect(formatCurrency(-123456)).toBe('-₱1,234.56');
    expect(formatCurrency(-100)).toBe('-₱1.00');
  });

  it('should handle large numbers with commas', () => {
    expect(formatCurrency(10000000)).toBe('₱100,000.00');
    expect(formatCurrency(123456789)).toBe('₱1,234,567.89');
  });

  it('should round non-integer values', () => {
    expect(formatCurrency(123.4)).toBe('₱1.23');
    expect(formatCurrency(123.6)).toBe('₱1.24');
  });
});

describe('parseCurrency', () => {
  it('should parse formatted currency strings', () => {
    expect(parseCurrency('₱1,234.56')).toBe(123456);
    expect(parseCurrency('₱500.00')).toBe(50000);
    expect(parseCurrency('₱1.00')).toBe(100);
  });

  it('should parse without PHP symbol', () => {
    expect(parseCurrency('1,234.56')).toBe(123456);
    expect(parseCurrency('500.00')).toBe(50000);
  });

  it('should handle zero', () => {
    expect(parseCurrency('₱0.00')).toBe(0);
    expect(parseCurrency('0.00')).toBe(0);
  });

  it('should return 0 for invalid input', () => {
    expect(parseCurrency('invalid')).toBe(0);
    expect(parseCurrency('')).toBe(0);
  });

  it('should handle negative amounts', () => {
    expect(parseCurrency('-₱100.00')).toBe(-10000);
  });
});
