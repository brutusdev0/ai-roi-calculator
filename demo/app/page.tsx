'use client';

import { useMemo, useState } from 'react';
import { sensitivityRange, type RoiResult } from 'ai-roi-calculator';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function formatPayback(months: number | null): string {
  if (months === null) return 'Never';
  if (months === 0) return 'Immediate';
  return `${months.toFixed(1)} months`;
}

interface FieldProps {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
}

function Field({ label, hint, value, onChange, min = 0, max, step = 1 }: FieldProps) {
  return (
    <div className="field">
      <label>
        {label}
        <span className="hint">{hint}</span>
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}

function Stat({
  name,
  value,
  signed,
}: {
  name: string;
  value: number;
  signed?: boolean;
}) {
  const cls = signed ? (value >= 0 ? 'value good' : 'value bad') : 'value';
  return (
    <div className="stat-row">
      <span className="name">{name}</span>
      <span className={cls}>{currency.format(value)}</span>
    </div>
  );
}

export default function Page() {
  const [hoursSavedPerWeek, setHours] = useState('10');
  const [hourlyCost, setHourly] = useState('50');
  const [implementationCost, setImpl] = useState('5000');
  const [monthlySubscriptionCost, setSub] = useState('200');
  const [weeksPerYear, setWeeks] = useState('48');

  const range = useMemo(() => {
    const inputs = {
      hoursSavedPerWeek: Number(hoursSavedPerWeek),
      hourlyCost: Number(hourlyCost),
      implementationCost: Number(implementationCost),
      monthlySubscriptionCost: Number(monthlySubscriptionCost),
      weeksPerYear: Number(weeksPerYear),
    };
    try {
      return sensitivityRange(inputs);
    } catch {
      return null;
    }
  }, [
    hoursSavedPerWeek,
    hourlyCost,
    implementationCost,
    monthlySubscriptionCost,
    weeksPerYear,
  ]);

  const expected: RoiResult | undefined = range?.expected;

  return (
    <main>
      <header className="page">
        <h1>AI ROI Calculator</h1>
        <p>
          Estimate whether an AI automation project pays for itself: enter what the manual
          work costs today and what the automation costs to build and run.
        </p>
      </header>

      <div className="grid">
        <section className="card">
          <h2>Your numbers</h2>
          <Field
            label="Hours saved per week"
            hint="Manual work eliminated once the automation is live"
            value={hoursSavedPerWeek}
            onChange={setHours}
            step={0.5}
          />
          <Field
            label="Hourly cost ($)"
            hint="Fully-loaded cost of the people doing that work"
            value={hourlyCost}
            onChange={setHourly}
            step={5}
          />
          <Field
            label="Implementation cost ($)"
            hint="One-time cost to build and roll out"
            value={implementationCost}
            onChange={setImpl}
            step={500}
          />
          <Field
            label="Monthly subscription ($)"
            hint="Recurring cost: subscriptions, API usage, hosting"
            value={monthlySubscriptionCost}
            onChange={setSub}
            step={50}
          />
          <Field
            label="Working weeks per year"
            hint="Used to annualize weekly savings (48 accounts for time off)"
            value={weeksPerYear}
            onChange={setWeeks}
            min={1}
            max={52}
          />
        </section>

        <section className="card">
          <h2>Results</h2>
          {!expected || !range ? (
            <p>Enter valid, non-negative numbers to see results.</p>
          ) : (
            <>
              <div className="headline">
                <span className="value">{formatPayback(expected.paybackMonths)}</span>
                <span className="label">to pay back the implementation cost</span>
              </div>
              <Stat name="Gross monthly savings" value={expected.grossMonthlySavings} />
              <Stat
                name="Net monthly savings"
                value={expected.netMonthlySavings}
                signed
              />
              <Stat name="Annual net savings" value={expected.annualNetSavings} signed />
              <Stat
                name="First-year net value"
                value={expected.firstYearNetValue}
                signed
              />
              <Stat
                name="Three-year net value"
                value={expected.threeYearNetValue}
                signed
              />
              {expected.firstYearRoiPercent !== null && (
                <div className="stat-row">
                  <span className="name">First-year ROI</span>
                  <span
                    className={
                      expected.firstYearRoiPercent >= 0 ? 'value good' : 'value bad'
                    }
                  >
                    {expected.firstYearRoiPercent.toFixed(0)}%
                  </span>
                </div>
              )}

              <table className="range">
                <thead>
                  <tr>
                    <th>Scenario (hours ±25%)</th>
                    <th>Net / month</th>
                    <th>Payback</th>
                  </tr>
                </thead>
                <tbody>
                  {(['pessimistic', 'expected', 'optimistic'] as const).map((k) => (
                    <tr key={k}>
                      <td style={{ textTransform: 'capitalize' }}>{k}</td>
                      <td>{currency.format(range[k].netMonthlySavings)}</td>
                      <td>{formatPayback(range[k].paybackMonths)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </section>
      </div>

      <footer className="page">
        Powered by the{' '}
        <a href="https://github.com/brutusdev0/ai-roi-calculator">ai-roi-calculator</a>{' '}
        package by Rick.
      </footer>
    </main>
  );
}
