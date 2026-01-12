import { describe, expect, it } from 'vitest';
import { calculateRoi, InvalidInputError, sensitivityRange } from '../src/index.js';

const baseline = {
  hoursSavedPerWeek: 10,
  hourlyCost: 50,
  implementationCost: 5000,
  monthlySubscriptionCost: 200,
};

describe('sensitivityRange', () => {
  it('brackets the expected case by varying hours saved ±25% by default', () => {
    const { pessimistic, expected, optimistic } = sensitivityRange(baseline);
    expect(expected).toEqual(calculateRoi(baseline));
    expect(pessimistic).toEqual(calculateRoi({ ...baseline, hoursSavedPerWeek: 7.5 }));
    expect(optimistic).toEqual(calculateRoi({ ...baseline, hoursSavedPerWeek: 12.5 }));
  });

  it('orders scenarios: pessimistic ≤ expected ≤ optimistic net savings', () => {
    const { pessimistic, expected, optimistic } = sensitivityRange(baseline);
    expect(pessimistic.netMonthlySavings).toBeLessThan(expected.netMonthlySavings);
    expect(expected.netMonthlySavings).toBeLessThan(optimistic.netMonthlySavings);
    // Slower payback in the pessimistic case.
    expect(pessimistic.paybackMonths!).toBeGreaterThan(expected.paybackMonths!);
  });

  it('honors a custom variation', () => {
    const { pessimistic, optimistic } = sensitivityRange(baseline, { variation: 0.5 });
    expect(pessimistic).toEqual(calculateRoi({ ...baseline, hoursSavedPerWeek: 5 }));
    expect(optimistic).toEqual(calculateRoi({ ...baseline, hoursSavedPerWeek: 15 }));
  });

  it('variation 0 collapses all three scenarios to the expected case', () => {
    const { pessimistic, expected, optimistic } = sensitivityRange(baseline, {
      variation: 0,
    });
    expect(pessimistic).toEqual(expected);
    expect(optimistic).toEqual(expected);
  });

  it('can flip the pessimistic case to never paying back', () => {
    // Expected net = $50/month; -25% hours drops gross below the subscription.
    const marginal = { ...baseline, hoursSavedPerWeek: 1, monthlySubscriptionCost: 150 };
    const { pessimistic, expected } = sensitivityRange(marginal);
    expect(expected.paybackMonths).not.toBeNull();
    expect(pessimistic.paybackMonths).toBeNull();
  });

  it.each([-0.1, 1.1, NaN])('rejects variation = %s', (variation) => {
    expect(() => sensitivityRange(baseline, { variation })).toThrowError(
      InvalidInputError,
    );
  });
});
