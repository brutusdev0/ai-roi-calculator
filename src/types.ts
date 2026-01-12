/**
 * Inputs describing an AI automation initiative.
 *
 * All monetary values share one currency unit (e.g. USD); the library never
 * converts or formats currency.
 */
export interface RoiInputs {
  /** Hours of manual work eliminated per week once the automation is live. */
  hoursSavedPerWeek: number;
  /**
   * Fully-loaded hourly cost of the people doing that work
   * (salary + benefits + overhead, not just base wage).
   */
  hourlyCost: number;
  /** One-time cost to build and roll out the automation (consulting, setup, training). */
  implementationCost: number;
  /** Recurring monthly cost to keep it running (subscriptions, API usage, hosting). */
  monthlySubscriptionCost: number;
  /**
   * Working weeks per year used to annualize weekly savings.
   * Defaults to 48 to account for vacation and holidays.
   */
  weeksPerYear?: number;
}

/** Result of evaluating one set of {@link RoiInputs}. */
export interface RoiResult {
  /** Value of labor saved per month, before recurring costs. */
  grossMonthlySavings: number;
  /** Labor saved per month minus the monthly subscription cost. May be negative. */
  netMonthlySavings: number;
  /** Net monthly savings × 12. */
  annualNetSavings: number;
  /**
   * Months until cumulative net savings cover the implementation cost.
   * `0` when there is no implementation cost; `null` when net savings are
   * zero or negative and the investment never pays back.
   */
  paybackMonths: number | null;
  /**
   * First-year return on the implementation cost, as a percentage:
   * (annual net savings − implementation cost) / implementation cost × 100.
   * `null` when the implementation cost is 0 (ratio is undefined).
   */
  firstYearRoiPercent: number | null;
  /** Total position after 12 months: annual net savings − implementation cost. */
  firstYearNetValue: number;
  /** Total position after 36 months: 3 × annual net savings − implementation cost. */
  threeYearNetValue: number;
}

/** Options for {@link sensitivityRange}. */
export interface SensitivityOptions {
  /**
   * How far to vary `hoursSavedPerWeek` in each direction, as a fraction
   * of the estimate (0.25 = ±25%). Defaults to 0.25.
   */
  variation?: number;
}

/** Expected result bracketed by pessimistic and optimistic scenarios. */
export interface SensitivityRange {
  /** Result with hours saved reduced by the variation. */
  pessimistic: RoiResult;
  /** Result at the estimated hours saved. */
  expected: RoiResult;
  /** Result with hours saved increased by the variation. */
  optimistic: RoiResult;
}
