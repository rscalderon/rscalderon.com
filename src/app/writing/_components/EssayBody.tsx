import Markdown, { type Components, type ExtraProps } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';
import SavingsChart from './SavingsChart';

type Node = NonNullable<ExtraProps['node']>;

const startsWith = (node: Node | undefined, tagName: string) => {
  const first = node?.children[0];
  return first?.type === 'element' && first.tagName === tagName;
};

type Child = Node['children'][number];

const text = (node: Child): string =>
  node.type === 'text'
    ? node.value
    : node.type === 'element'
      ? node.children.map(text).join('')
      : '';

/** The text of each cell, row by row. */
const cells = (node: Node | undefined): string[][] =>
  node?.children.flatMap((child) => {
    if (child.type !== 'element') return [];
    if (child.tagName !== 'tr') return cells(child);
    return [
      child.children.filter((cell) => cell.type === 'element').map((cell) => text(cell).trim()),
    ];
  }) ?? [];

// The class names set here are styled under `.essay` in globals.css. They mark what CSS
// alone can't see: `:first-child` and `:only-child` ignore the text around an element.
const components: Components = {
  // The page title is the only h1.
  h1: 'h2',

  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,

  table: ({ node, children }) => {
    // Only a table with exactly these headers is drawn as the savings curve.
    const [headers, ...rows] = cells(node);
    if (headers?.join(' | ') === 'GitHub bill | Net saving') {
      return (
        <SavingsChart points={rows.map(([bill, label]) => ({ bill, label }))}>
          <table>{children}</table>
        </SavingsChart>
      );
    }
    return (
      <div className="table-scroll" role="region" aria-label="Table" tabIndex={0}>
        <table>{children}</table>
      </div>
    );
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
