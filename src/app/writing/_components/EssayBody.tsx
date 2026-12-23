import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';

// The class names set here are styled under `.essay` in globals.css. They mark what CSS
// alone can't see: `:first-child` and `:only-child` ignore the text around an element.
const components: Components = {
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,

  table: ({ children }) => (
    <div className="table-scroll">
      <table>{children}</table>
    </div>
  ),

  // A line that is all bold becomes the caption of a table right after it.
  p: ({ node, children }) => {
    const [first, ...rest] = node?.children ?? [];
    const bold = rest.length === 0 && first?.type === 'element' && first.tagName === 'strong';
    return <p className={bold ? 'bold-line' : undefined}>{children}</p>;
  },

  // A bullet that starts with code reads as "setting, then its explanation".
  li: ({ node, children, className }) => {
    const first = node?.children[0];
    const setting = first?.type === 'element' && first.tagName === 'code';
    return <li className={setting ? 'setting' : className}>{children}</li>;
  },
};

export default function EssayBody({ markdown }: { markdown: string }) {
  return (
    <div className="essay">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </Markdown>
    </div>
  );
}
