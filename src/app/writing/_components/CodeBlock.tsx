'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** A code block with a Copy button. The button appears after mount: without JavaScript it could not work. */
export default function CodeBlock({ children }: { children: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null);
  const [mounted, setMounted] = useState(false);
  const [label, setLabel] = useState('Copy');

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (label === 'Copy') return;
    const timer = setTimeout(() => setLabel('Copy'), 1500);
    return () => clearTimeout(timer);
  }, [label]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pre.current!.textContent!.replace(/\n$/, ''));
      setLabel('Copied');
    } catch {
      getSelection()?.selectAllChildren(pre.current!);
      setLabel('Press ⌘C');
    }
  };

  return (
    <div className="code-block">
      <pre ref={pre}>{children}</pre>
      {mounted && (
        <button type="button" onClick={copy} aria-live="polite">
          {label}
        </button>
      )}
    </div>
  );
}
