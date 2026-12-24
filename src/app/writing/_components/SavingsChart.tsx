import type { ReactNode } from 'react';

const MIN = 43;
const MAX = 10_000;

// RunsOn's yearly license plus its control plane, per month.
const fixedCost = (license: number) => license / 12 + 6.66;
const small = fixedCost(350);
const large = fixedCost(1050);

/**
 * The percentage saved on a monthly GitHub bill, at 2 vCPU list prices: spot compute costs a
 * sixth of GitHub's. With 10-minute jobs the $350 license covers bills up to about $3,000 and
 * the $1,050 one covers $10,000. The curve smooths that step, from $1,000 up.
 */
export function saving(bill: number): number {
  const fixed = bill <= 1000 ? small : small * (bill / 1000) ** Math.log10(large / small);
  return Math.max(0, (100 * 5) / 6 - (100 * fixed) / bill);
}

const x = (bill: number) => (100 * Math.log(bill / MIN)) / Math.log(MAX / MIN);
const y = (percent: number) => 100 - percent;
const at = (n: number) => `${n.toFixed(2)}%`;

const STEPS = 80;
const curve = Array.from({ length: STEPS + 1 }, (_, i) => {
  const bill = MIN * (MAX / MIN) ** (i / STEPS);
  return `${x(bill).toFixed(2)},${y(saving(bill)).toFixed(2)}`;
}).join(' ');

type Props = {
  /** The labeled points: a bill such as "$1,000", and the text to show next to it. */
  points: { bill: string; label: string }[];
  /** The table the points come from. Screen readers get this instead of the drawing. */
  children: ReactNode;
};

export default function SavingsChart({ points, children }: Props) {
  return (
    <div className="savings">
      <div className="sr-only">{children}</div>
      <div className="plot" aria-hidden="true">
        {[0, 25, 50, 75, 100].map((percent) => (
          <div key={percent} className="grid-line" style={{ top: at(y(percent)) }}>
            <span>{percent}%</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline points={curve} vectorEffect="non-scaling-stroke" />
        </svg>
        {points.map(({ bill, label }) => {
          const amount = Number(bill.replace(/[$,]/g, ''));
          return (
            <div key={bill} className="point" style={{ left: at(x(amount)) }}>
              <span className="tick">{bill}</span>
              <div className="dot" style={{ top: at(y(saving(amount))) }}>
                <span>{label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
