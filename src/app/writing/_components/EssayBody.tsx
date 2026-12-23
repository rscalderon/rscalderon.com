import Markdown, { type Components, type ExtraProps } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';

type Node = NonNullable<ExtraProps['node']>;

const startsWith = (node: Node | undefined, tagName: string) => {
  const first = node?.children[0];
  return first?.type === 'element' && first.tagName === tagName;
};

// The class names set here are styled under `.essay` in globals.css. They mark what CSS
// alone can't see: `:first-child` and `:only-child` ignore the text around an element.
const components: Components = {
  // The page title is the only h1.
  h1: 'h2',

  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,

  table: ({ children }) => (
    <div className="table-scroll" role="region" aria-label="Table" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),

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
