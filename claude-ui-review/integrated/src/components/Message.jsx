import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';
import { Logo } from './Icons';
import { providerName } from '../lib/providers';

const mdComponents = {
  pre: ({ children }) => children, // CodeBlock renders its own <pre>
  code({ className, children }) {
    const text = String(children).replace(/\n$/, '');
    const lang = /language-([\w+-]+)/.exec(className || '')?.[1];
    return lang || text.includes('\n') ? <CodeBlock lang={lang} code={text} /> : <code>{children}</code>;
  },
  table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
  a: ({ node, children, ...p }) => <a {...p} target="_blank" rel="noreferrer">{children}</a>,
};

function Meta({ m }) {
  const name = providerName(m.provider);
  return (
    <div className="meta">
      {name && <span>Answered by {name}</span>}
      {typeof m.latencySeconds === 'number' && <span>{m.latencySeconds.toFixed(2)} s</span>}
      {m.fallbackUsed && <span className="badge">Automatic fallback used</span>}
    </div>
  );
}

export default function Message({ message }) {
  if (message.role === 'user') return <div className="msg user"><div className="bubble">{message.content}</div></div>;
  const isError = message.role === 'error';
  return (
    <div className="msg bot">
      <Logo size={26} />
      <div className="bot-body">
        {isError
          ? <p className="err" role="alert">{message.content}</p>
          : <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>{message.content}</ReactMarkdown></div>}
        {!isError && <Meta m={message} />}
      </div>
    </div>
  );
}
