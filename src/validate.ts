import type { RoiInputs } from './types.js';

/** Thrown when {@link RoiInputs} contain values the model can't reason about. */
export class InvalidInputError extends Error {
  constructor(
    /** The offending input field. */
    public readonly field: string,
    message: string,
  ) {
    super(message);
    this.name = 'InvalidInputError';
  }
}

function assertFiniteNonNegative(field: string, value: number): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new InvalidInputError(field, `${field} must be a finite number, got ${value}`);
  }
  if (value < 0) {
    throw new InvalidInputError(field, `${field} must be >= 0, got ${value}`);
  }
}

/**
 * Validates inputs and applies defaults. Throws {@link InvalidInputError}
 * on non-finite or negative values, or a nonsensical `weeksPerYear`.
 */
export function normalizeInputs(inputs: RoiInputs): Required<RoiInputs> {
  assertFiniteNonNegative('hoursSavedPerWeek', inputs.hoursSavedPerWeek);
  assertFiniteNonNegative('hourlyCost', inputs.hourlyCost);
  assertFiniteNonNegative('implementationCost', inputs.implementationCost);
  assertFiniteNonNegative('monthlySubscriptionCost', inputs.monthlySubscriptionCost);

  const weeksPerYear = inputs.weeksPerYear ?? 48;
  assertFiniteNonNegative('weeksPerYear', weeksPerYear);
  if (weeksPerYear === 0 || weeksPerYear > 52) {
    throw new InvalidInputError(
      'weeksPerYear',
      `weeksPerYear must be between 1 and 52, got ${weeksPerYear}`,
    );
  }

  return { ...inputs, weeksPerYear };
}
