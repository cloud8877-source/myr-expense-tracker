import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/utils';

/**
 * Unit Tests for Utility Functions
 *
 * Tests the cn (className) utility and other helper functions.
 */

describe('cn utility', () => {
  describe('basic functionality', () => {
    it('merges class names correctly', () => {
      const result = cn('foo', 'bar');
      expect(result).toBe('foo bar');
    });

    it('handles single class name', () => {
      const result = cn('single-class');
      expect(result).toBe('single-class');
    });

    it('handles empty input', () => {
      const result = cn();
      expect(result).toBe('');
    });

    it('handles null and undefined values', () => {
      const result = cn('valid', null, undefined, 'also-valid');
      expect(result).toBe('valid also-valid');
    });

    it('handles false values in conditionals', () => {
      const condition = false;
      const result = cn('base', condition && 'conditional');
      expect(result).toBe('base');
    });

    it('includes truthy conditional classes', () => {
      const condition = true;
      const result = cn('base', condition && 'conditional');
      expect(result).toBe('base conditional');
    });
  });

  describe('tailwind merge behavior', () => {
    it('merges conflicting tailwind classes (last wins)', () => {
      const result = cn('px-2', 'px-4');
      expect(result).toBe('px-4');
    });

    it('merges conflicting color classes', () => {
      const result = cn('text-red-500', 'text-blue-500');
      expect(result).toBe('text-blue-500');
    });

    it('merges conflicting background classes', () => {
      const result = cn('bg-primary', 'bg-secondary');
      expect(result).toBe('bg-secondary');
    });

    it('preserves non-conflicting classes', () => {
      const result = cn('px-4', 'py-2', 'text-lg');
      expect(result).toBe('px-4 py-2 text-lg');
    });

    it('handles responsive variants correctly', () => {
      const result = cn('md:px-4', 'lg:px-6');
      expect(result).toBe('md:px-4 lg:px-6');
    });
  });

  describe('clsx integration', () => {
    it('handles object syntax', () => {
      const result = cn({
        'active': true,
        'disabled': false,
        'visible': true,
      });
      expect(result).toBe('active visible');
    });

    it('handles array syntax', () => {
      const result = cn(['class1', 'class2']);
      expect(result).toBe('class1 class2');
    });

    it('handles mixed syntax', () => {
      const result = cn(
        'base',
        ['array-class'],
        { 'object-class': true },
        'final'
      );
      expect(result).toBe('base array-class object-class final');
    });
  });
});

describe('Number formatting helpers', () => {
  // These would test any currency/number formatters

  it('formats Malaysian Ringgit correctly', () => {
    const formatMYR = (amount: number): string => {
      return `RM ${amount.toFixed(2)}`;
    };

    expect(formatMYR(100)).toBe('RM 100.00');
    expect(formatMYR(50.5)).toBe('RM 50.50');
    expect(formatMYR(1234.567)).toBe('RM 1234.57');
    expect(formatMYR(0)).toBe('RM 0.00');
  });

  it('formats percentages correctly', () => {
    const formatPercent = (value: number): string => {
      return `${value.toFixed(1)}%`;
    };

    expect(formatPercent(50)).toBe('50.0%');
    expect(formatPercent(33.333)).toBe('33.3%');
    expect(formatPercent(100)).toBe('100.0%');
    expect(formatPercent(0)).toBe('0.0%');
  });

  it('handles negative amounts', () => {
    const formatMYR = (amount: number): string => {
      const abs = Math.abs(amount);
      const prefix = amount < 0 ? '-' : '';
      return `${prefix}RM ${abs.toFixed(2)}`;
    };

    expect(formatMYR(-50)).toBe('-RM 50.00');
    expect(formatMYR(50)).toBe('RM 50.00');
  });
});

describe('Date formatting helpers', () => {
  it('formats month-year correctly', () => {
    const formatMonthYear = (date: Date): string => {
      return date.toLocaleDateString('en-MY', {
        month: 'long',
        year: 'numeric',
      });
    };

    const jan2024 = new Date(2024, 0, 15);
    expect(formatMonthYear(jan2024)).toContain('January');
    expect(formatMonthYear(jan2024)).toContain('2024');
  });

  it('formats day-month-year correctly', () => {
    const formatFullDate = (date: Date): string => {
      return date.toLocaleDateString('en-MY', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    };

    const date = new Date(2024, 5, 15);
    expect(formatFullDate(date)).toContain('15');
    expect(formatFullDate(date)).toContain('Jun');
  });
});

describe('Calculation helpers', () => {
  it('calculates percentage correctly', () => {
    const calculatePercent = (value: number, total: number): number => {
      if (total === 0) return 0;
      return (value / total) * 100;
    };

    expect(calculatePercent(50, 100)).toBe(50);
    expect(calculatePercent(1, 4)).toBe(25);
    expect(calculatePercent(0, 100)).toBe(0);
    expect(calculatePercent(100, 0)).toBe(0);  // Handles division by zero
  });

  it('calculates remaining budget correctly', () => {
    const calculateRemaining = (budget: number, spent: number): number => {
      return budget - spent;
    };

    expect(calculateRemaining(1000, 600)).toBe(400);
    expect(calculateRemaining(500, 500)).toBe(0);
    expect(calculateRemaining(500, 700)).toBe(-200);  // Over budget
  });

  it('calculates month-over-month change correctly', () => {
    const calculateChange = (current: number, previous: number): number => {
      if (previous === 0) return 0;
      return ((current - previous) / previous) * 100;
    };

    expect(calculateChange(110, 100)).toBe(10);  // 10% increase
    expect(calculateChange(90, 100)).toBe(-10);  // 10% decrease
    expect(calculateChange(100, 100)).toBe(0);   // No change
    expect(calculateChange(100, 0)).toBe(0);     // Handles zero previous
  });
});
