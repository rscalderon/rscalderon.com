/**
 * Open a URL in a new tab by clicking a link.
 *
 * Not `window.open`: some browser extensions and embedded browsers remove or replace it.
 */
export function openInNewTab(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.append(link);
  link.click();
  link.remove();
}
