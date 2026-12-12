import { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import oneDark from 'react-syntax-highlighter/dist/esm/styles/prism/one-dark';
import oneLight from 'react-syntax-highlighter/dist/esm/styles/prism/one-light';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import { useTheme } from '../context/ThemeContext';
import { useCopy } from '../hooks/useCopy';

[
  ['jsx', jsx],
  ['javascript', javascript],
  ['js', javascript],
  ['typescript', typescript],
  ['ts', typescript],
  ['tsx', typescript],
  ['python', python],
  ['py', python],
  ['bash', bash],
  ['sh', bash],
  ['shell', bash],
  ['json', json],
  ['css', css],
  ['sql', sql],
  ['html', markup],
  ['xml', markup],
].forEach(([name, lang]) => SyntaxHighlighter.registerLanguage(name, lang));

export function CodeBlock({ language = 'text', code }) {
  const { resolvedTheme } = useTheme();
  const [copied, copy] = useCopy();

  return (
    <div className="not-prose my-1 overflow-hidden rounded-xl border border-line bg-code">
      <div className="flex items-center justify-between border-b border-line px-3.5 py-1.5">
        <span className="font-mono text-[11.5px] lowercase text-subtle">{language}</span>
        <button
          type="button"
          onClick={() => copy(code)}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          aria-label="Copy code"
        >
          {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy code'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={resolvedTheme === 'dark' ? oneDark : oneLight}
        customStyle={{ margin: 0, padding: '1rem 1.1rem', background: 'transparent', fontSize: '0.84rem', lineHeight: 1.65 }}
        codeTagProps={{ style: { background: 'transparent', fontFamily: 'var(--font-mono)' } }}
        wrapLongLines={false}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

const components = {
  pre: ({ children }) => <>{children}</>,
  code({ className, children }) {
    const match = /language-([\w-]+)/.exec(className || '');
    const text = String(children ?? '').replace(/\n$/, '');
    if (match || text.includes('\n')) return <CodeBlock language={match?.[1] || 'text'} code={text} />;
    return <code className="inline-code">{children}</code>;
  },
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table>{children}</table>
    </div>
  ),
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  ),
};

function MarkdownRenderer({ content }) {
  return (
    <div className="prose-chat">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default memo(MarkdownRenderer);
