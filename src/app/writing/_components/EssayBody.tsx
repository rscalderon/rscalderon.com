import type { CSSProperties } from 'react';
import Markdown, { type Components, type ExtraProps } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';

type Node = NonNullable<ExtraProps['node']>;

const startsWith = (node: Node | undefined, tagName: string) => {
  const first = node?.children[0];
  return first?.type === 'element' && first.tagName === tagName;
};

type Child = Node['children'][number];

const text = (node: Child): string =>
  node.type === 'text' ? node.value : node.type === 'element' ? node.children.map(text).join('') : '';

// The number in a cell that holds only a percentage, such as "~48%".
const percent = (cell: Child) => Number(/^~?(\d+)%$/.exec(text(cell).trim())?.[1] ?? NaN);

const elements = (node: Node | undefined, tagName: string): Node[] =>
  node?.children.flatMap((child) =>
    child.type !== 'element' ? [] : child.tagName === tagName ? [child] : elements(child, tagName),
  ) ?? [];

// The class names set here are styled under `.essay` in globals.css. They mark what CSS
// alone can't see: `:first-child` and `:only-child` ignore the text around an element.
const components: Components = {
  // The page title is the only h1.
  h1: 'h2',

  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,

  // A table of names and percentages is drawn as bars, the longest filling the width.
  table: ({ node, children }) => {
    const rows = elements(node, 'tr').map((row) => elements(row, 'td')).filter((cells) => cells.length > 0);
    const pairs = rows.every((cells) => cells.length === 2);
    const values = pairs ? rows.map((cells) => percent(cells[1])).filter((value) => value > 0) : [];
    const bars = values.length > 0;
    return (
      <div
        className={bars ? 'table-scroll bars' : 'table-scroll'}
        style={bars ? ({ '--max': Math.max(...values) } as CSSProperties) : undefined}
        role="region"
        aria-label="Table"
        tabIndex={0}
      >
        <table>{children}</table>
      </div>
    );
  },

  td: ({ node, ...props }) => {
    const value = node ? percent(node) : NaN;
    if (!(value > 0)) return <td {...props} />;
    return <td {...props} className="bar" style={{ ...props.style, '--value': value } as CSSProperties} />;
  },

  // A line that is all bold becomes the caption of a table right after it.
  p: ({ node, ...props }) => {
    const bold = node?.children.length === 1 && startsWith(node, 'strong');
    return <p {...props} className={bold ? 'bold-line' : props.className} />;
  },

  // Bullets that all start with code read as "setting, then its explanation".
  ul: ({ node, ...props }) => {
    const items = node?.children.filter((child) => child.type === 'element') ?? [];
    const settings = items.every((item) => startsWith(item, 'code'));
    return <ul {...props} className={settings ? 'settings' : props.className} />;
  },
};

export default function EssayBody({ markdown }: { markdown: string }) {
  return (
    <div className="essay">
      <Markdown remarkPlugins={[remarkGfm]} components={components} skipHtml>
        {markdown}
      </Markdown>
    </div>
  );
}
