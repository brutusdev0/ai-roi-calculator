import type { RoiInputs, RoiResult } from './types.js';
import { normalizeInputs } from './validate.js';

/**
 * Evaluates the ROI of an AI automation initiative.
 *
 * @throws {InvalidInputError} on negative or non-finite inputs.
 */
export function calculateRoi(inputs: RoiInputs): RoiResult {
  const {
    hoursSavedPerWeek,
    hourlyCost,
    implementationCost,
    monthlySubscriptionCost,
    weeksPerYear,
  } = normalizeInputs(inputs);

  const grossMonthlySavings = (hoursSavedPerWeek * hourlyCost * weeksPerYear) / 12;
  const netMonthlySavings = grossMonthlySavings - monthlySubscriptionCost;
  const annualNetSavings = netMonthlySavings * 12;

  let paybackMonths: number | null;
  if (implementationCost === 0) {
    paybackMonths = 0;
  } else if (netMonthlySavings <= 0) {
    paybackMonths = null;
  } else {
    paybackMonths = implementationCost / netMonthlySavings;
  }

  const firstYearNetValue = annualNetSavings - implementationCost;
  const firstYearRoiPercent =
    implementationCost === 0 ? null : (firstYearNetValue / implementationCost) * 100;

  return {
    grossMonthlySavings,
    netMonthlySavings,
    annualNetSavings,
    paybackMonths,
    firstYearRoiPercent,
    firstYearNetValue,
    threeYearNetValue: annualNetSavings * 3 - implementationCost,
  };
}
