import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import EssayBody from './EssayBody';

const code = "- name: Cache\n  if: ${{ a == 'b' }}\n  uses: x/y@v2 # <pin>";
const fenced = '```yaml\n' + code + '\n```';

function mockClipboard(writeText: () => Promise<void>) {
  const spy = vi.fn(writeText);
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: spy } });
  return spy;
}

describe('EssayBody', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('renders a table inside its own scrolling wrapper, reachable by keyboard', () => {
    render(<EssayBody markdown={'| a | b |\n| - | - |\n| 1 | 2 |'} />);
    const wrapper = screen.getByRole('region', { name: 'Table' });
    expect(wrapper).toContainElement(screen.getByRole('table'));
    expect(wrapper).toHaveClass('table-scroll');
    expect(wrapper).toHaveAttribute('tabindex', '0');
  });

  it('draws a table of names and percentages as bars, and keeps it a table', () => {
    render(<EssayBody markdown={'| Bill | Saving |\n| - | - |\n| $43 | break-even |\n| $100 | ~48% |\n| $2,000 | ~82% |'} />);
    const wrapper = screen.getByRole('region', { name: 'Table' });
    expect(wrapper).toHaveClass('table-scroll', 'bars');
    expect(wrapper.style.getPropertyValue('--max')).toBe('82');
    expect(screen.getByRole('cell', { name: '~48%' }).style.getPropertyValue('--value')).toBe('48');
    expect(screen.getByRole('cell', { name: 'break-even' })).not.toHaveClass('bar');
    expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Bill', 'Saving']);
    expect(screen.getByRole('row', { name: '$100 ~48%' })).toBeInTheDocument();
  });

  it.each([
    ['other values', '| a | b |\n| - | - |\n| 1 | $2 |'],
    ['one column', '| a |\n| - |\n| 20% |'],
    ['more columns', '| a | b | c |\n| - | - | - |\n| 1 | 20% | x |'],
  ])('leaves a table with %s as a plain table', (_, markdown) => {
    render(<EssayBody markdown={markdown} />);
    expect(screen.getByRole('region', { name: 'Table' })).not.toHaveClass('bars');
  });

  it('marks a line as a table caption only when all of it is bold', () => {
    const { container } = render(<EssayBody markdown={'**Prices**\n\nSome **bold** text.'} />);
    const [prices, text] = container.querySelectorAll('p');
    expect(prices).toHaveClass('bold-line');
    expect(text).not.toHaveClass('bold-line');
  });

  it('marks a list as settings only when every bullet starts with code', () => {
    const list = (...bullets: string[]) => {
      const { container } = render(<EssayBody markdown={bullets.map((b) => `- ${b}`).join('\n')} />);
      return container.querySelector('ul');
    };
    expect(list('`Key` The value.', '`Other: false`')).toHaveClass('settings');
    expect(list('`Key` The value.', 'Use `other` here.')).not.toHaveClass('settings');
  });

  it('links a footnote to its text and back', () => {
    const { container } = render(<EssayBody markdown={'A claim.[^1]\n\n[^1]: The source.'} />);
    const links = [...container.querySelectorAll('a')];
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(document.getElementById(link.getAttribute('href')!.slice(1)), link.outerHTML).not.toBeNull();
    }
  });

  it('renders a top-level heading as h2, since the page title is the h1', () => {
    render(<EssayBody markdown={'# Part one'} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Part one' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });

  it('keeps the number a list starts at', () => {
    render(<EssayBody markdown={'4. Four\n5. Five'} />);
    expect(screen.getByRole('list')).toHaveAttribute('start', '4');
  });

  it('copies the exact text of a code block', async () => {
    const writeText = mockClipboard(() => Promise.resolve());
    const { container } = render(<EssayBody markdown={fenced} />);
    expect(container.querySelector('pre code')?.textContent?.trimEnd()).toBe(code);

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(code);
  });

  it('asks the reader to copy by hand when the clipboard is blocked', async () => {
    mockClipboard(() => Promise.reject(new Error('blocked')));
    render(<EssayBody markdown={fenced} />);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect(await screen.findByRole('button', { name: 'Press ⌘C' })).toBeInTheDocument();
    // ⌘C only works if the code is selected.
    expect(getSelection()?.toString().trimEnd()).toBe(code);
  });

  it('leaves the Copy button out of the served HTML, where it could not work', () => {
    expect(renderToString(<EssayBody markdown={fenced} />)).not.toContain('<button');
  });

  it('gives inline code no Copy button', () => {
    render(<EssayBody markdown="Run `gh variable delete`." />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('does not render HTML from the Markdown', () => {
    const { container } = render(<EssayBody markdown={'<script>alert(1)</script>\n\nHi <b>there</b>'} />);
    expect(container.querySelector('script, b')).toBeNull();
  });

  it('keeps private notes in HTML comments off the page', () => {
    const { container } = render(<EssayBody markdown={'<!-- todo -->\n\nHi <!-- todo --> there'} />);
    expect(container).not.toHaveTextContent('todo');
    expect(container).toHaveTextContent('Hi there');
  });
});
