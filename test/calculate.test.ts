import { describe, expect, it } from 'vitest';
import { calculateRoi, InvalidInputError } from '../src/index.js';

// Baseline: 10 h/week at $50/h, $5,000 build, $200/month to run, 48 weeks/year.
// Gross monthly = 10 * 50 * 48 / 12 = $2,000.
const baseline = {
  hoursSavedPerWeek: 10,
  hourlyCost: 50,
  implementationCost: 5000,
  monthlySubscriptionCost: 200,
};

describe('calculateRoi', () => {
  it('computes savings, payback, and ROI for a typical project', () => {
    const r = calculateRoi(baseline);
    expect(r.grossMonthlySavings).toBe(2000);
    expect(r.netMonthlySavings).toBe(1800);
    expect(r.annualNetSavings).toBe(21600);
    expect(r.paybackMonths).toBeCloseTo(5000 / 1800, 10);
    expect(r.firstYearNetValue).toBe(16600);
    expect(r.firstYearRoiPercent).toBeCloseTo(332, 10);
    expect(r.threeYearNetValue).toBe(21600 * 3 - 5000);
  });

  it('defaults weeksPerYear to 48 and honors an explicit value', () => {
    const explicit = calculateRoi({ ...baseline, weeksPerYear: 52 });
    expect(explicit.grossMonthlySavings).toBeCloseTo((10 * 50 * 52) / 12, 10);
    expect(calculateRoi({ ...baseline, weeksPerYear: 48 })).toEqual(
      calculateRoi(baseline),
    );
  });

  it('returns null payback when subscription eats all savings', () => {
    const r = calculateRoi({ ...baseline, monthlySubscriptionCost: 2000 });
    expect(r.netMonthlySavings).toBe(0);
    expect(r.paybackMonths).toBeNull();
  });

  it('reports negative net savings when the tool costs more than it saves', () => {
    const r = calculateRoi({ ...baseline, monthlySubscriptionCost: 2500 });
    expect(r.netMonthlySavings).toBe(-500);
    expect(r.annualNetSavings).toBe(-6000);
    expect(r.paybackMonths).toBeNull();
    expect(r.firstYearNetValue).toBe(-11000);
  });

  it('handles zero implementation cost: instant payback, undefined ROI ratio', () => {
    const r = calculateRoi({ ...baseline, implementationCost: 0 });
    expect(r.paybackMonths).toBe(0);
    expect(r.firstYearRoiPercent).toBeNull();
    expect(r.firstYearNetValue).toBe(r.annualNetSavings);
  });

  it('handles zero hours saved: pure cost', () => {
    const r = calculateRoi({ ...baseline, hoursSavedPerWeek: 0 });
    expect(r.grossMonthlySavings).toBe(0);
    expect(r.netMonthlySavings).toBe(-200);
    expect(r.paybackMonths).toBeNull();
  });

  it.each([
    ['hoursSavedPerWeek', { ...baseline, hoursSavedPerWeek: -1 }],
    ['hourlyCost', { ...baseline, hourlyCost: NaN }],
    ['implementationCost', { ...baseline, implementationCost: Infinity }],
    ['monthlySubscriptionCost', { ...baseline, monthlySubscriptionCost: -0.01 }],
  ])('rejects invalid %s', (field, inputs) => {
    expect(() => calculateRoi(inputs)).toThrowError(InvalidInputError);
    try {
      calculateRoi(inputs);
    } catch (e) {
      expect((e as InvalidInputError).field).toBe(field);
    }
  });

  it.each([0, 53, -5, NaN])('rejects weeksPerYear = %s', (weeksPerYear) => {
    expect(() => calculateRoi({ ...baseline, weeksPerYear })).toThrowError(
      InvalidInputError,
    );
  });
});
