import { calculateRoi } from './calculate.js';
import type { RoiInputs, SensitivityOptions, SensitivityRange } from './types.js';
import { InvalidInputError } from './validate.js';

/**
 * Brackets an ROI estimate with pessimistic and optimistic scenarios by
 * varying `hoursSavedPerWeek` — the input people most often overestimate —
 * by ±`variation` (default ±25%).
 *
 * @throws {InvalidInputError} on invalid inputs or a variation outside [0, 1].
 */
export function sensitivityRange(
  inputs: RoiInputs,
  options: SensitivityOptions = {},
): SensitivityRange {
  const variation = options.variation ?? 0.25;
  if (!Number.isFinite(variation) || variation < 0 || variation > 1) {
    throw new InvalidInputError(
      'variation',
      `variation must be between 0 and 1, got ${variation}`,
    );
  }

  const withHours = (factor: number): RoiInputs => ({
    ...inputs,
    hoursSavedPerWeek: inputs.hoursSavedPerWeek * factor,
  });

  return {
    pessimistic: calculateRoi(withHours(1 - variation)),
    expected: calculateRoi(inputs),
    optimistic: calculateRoi(withHours(1 + variation)),
  };
}
