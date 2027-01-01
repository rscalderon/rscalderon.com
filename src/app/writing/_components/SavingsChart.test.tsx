import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { getEssay } from '@/lib/writing';
import EssayBody from './EssayBody';
import { saving } from './SavingsChart';

describe('SavingsChart', () => {
  it('draws the essay’s savings table, with labels that match the curve', () => {
    const { container } = render(
      <EssayBody markdown={getEssay('cut-your-github-actions-bill')!.body} />,
    );
    expect(container.querySelectorAll('.savings polyline')).toHaveLength(1);

    const points = [...container.querySelectorAll('.savings .point')].map((point) => [
      point.querySelector('.tick')!.textContent!,
      point.querySelector('.dot')!.textContent!,
    ]);
    expect(points.map(([bill]) => bill)).toEqual(['$43', '$100', '$250', '$1,000', '$10,000']);
    for (const [bill, label] of points) {
      const percent = Math.round(saving(Number(bill.replace(/[$,]/g, ''))));
      expect(label, bill).toBe(percent === 0 ? 'break-even' : `~${percent}%`);
    }
  });

  it('gives screen readers the table and hides the drawing', () => {
    const { container } = render(
      <EssayBody
        markdown={'| GitHub bill | Net saving |\n| - | - |\n| $43 | break-even |\n| $100 | ~48% |'}
      />,
    );
    const table = within(screen.getByRole('table'));
    expect(table.getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'GitHub bill',
      'Net saving',
    ]);
    expect(table.getByRole('row', { name: '$100 ~48%' })).toBeInTheDocument();
    expect(container.querySelector('.savings .plot')).toHaveAttribute('aria-hidden', 'true');
  });

  it('leaves any other table of percentages as a table', () => {
    const { container } = render(
      <EssayBody markdown={'| Team | Saving |\n| - | - |\n| Web | ~48% |'} />,
    );
    expect(container.querySelector('.savings')).toBeNull();
    expect(screen.getByRole('region', { name: 'Table' })).toBeInTheDocument();
  });

  it('never goes below break-even, and levels off under 83.4%', () => {
    expect(saving(20)).toBe(0);
    expect(saving(1000)).toBeCloseTo(79.75, 2);
    expect(saving(1000.01)).toBeCloseTo(saving(1000), 2);
    expect(saving(10_000)).toBeCloseTo(82.39, 2);
  });
});
