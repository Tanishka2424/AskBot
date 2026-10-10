import { useState } from 'react';
import Icon from './Icons';

export default function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  };

  return (
    <div className="code">
      <div className="code-head">
        <span>{lang || 'code'}</span>
        <button
          className="copy-btn"
          onClick={copy}
          aria-live="polite"
        >
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          {copied ? 'Copied' : 'Copy code'}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}