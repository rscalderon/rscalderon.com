import { afterEach, describe, expect, it, vi } from 'vitest';
import { openInNewTab } from './open-in-new-tab';

afterEach(() => vi.unstubAllGlobals());

describe('openInNewTab', () => {
  it('clicks a new-tab link, even without window.open, and cleans up', () => {
    vi.stubGlobal('open', undefined);
    const clicked: (string | null)[][] = [];
    const onClick = (event: MouseEvent) => {
      event.preventDefault();
      if (!(event.target instanceof HTMLAnchorElement)) return;
      const link = event.target;
      clicked.push(['href', 'target', 'rel'].map((name) => link.getAttribute(name)));
    };
    document.addEventListener('click', onClick);
    openInNewTab('/game');
    document.removeEventListener('click', onClick);

    expect(clicked).toEqual([['/game', '_blank', 'noopener noreferrer']]);
    expect(document.querySelector('a')).toBeNull();
  });
});
