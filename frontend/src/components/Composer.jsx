import { useEffect, useRef } from 'react';
import Icon from './Icons';

// Enter sends, Shift+Enter adds a new line. `disabled` = a response is loading.
export default function Composer({ value, onChange, onSend, disabled, autoFocus }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; if (!el) return; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 176) + 'px'; }, [value]);
  useEffect(() => { if (autoFocus) ref.current?.focus(); }, [autoFocus]);
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (!disabled && value.trim()) onSend(); }
  };
  return (
    <div className="comp">
      <textarea ref={ref} rows={1} maxLength={4000} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={onKeyDown} placeholder="Ask anything..." aria-label="Message" />
      <button className="send" onClick={onSend} disabled={disabled || !value.trim()} aria-label="Send message"><Icon name="arrow" size={20} /></button>
    </div>
  );
}
