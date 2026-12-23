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

  it('renders a table inside its own scrolling wrapper', () => {
    render(<EssayBody markdown={'| a | b |\n| - | - |\n| 1 | 2 |'} />);
    expect(screen.getByRole('table').parentElement).toHaveClass('table-scroll');
  });

  it('marks a line as a table caption only when all of it is bold', () => {
    const { container } = render(<EssayBody markdown={'**Prices**\n\nSome **bold** text.'} />);
    const [prices, text] = container.querySelectorAll('p');
    expect(prices).toHaveClass('bold-line');
    expect(text).not.toHaveClass('bold-line');
  });

  it('marks a bullet as a setting only when it starts with code', () => {
    const { container } = render(<EssayBody markdown={'1. Step\n\n   - `Key` The value.\n   - Use `other` here.'} />);
    const [setting, plain] = container.querySelectorAll('ul > li');
    expect(setting).toHaveClass('setting');
    expect(plain).not.toHaveClass('setting');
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
});
