import { useEffect, useRef } from 'react';
import Message from './Message';
import { Logo } from './Icons';

// Auto-scrolls only while the reader is already near the bottom.
export default function MessageList({ messages, loading }) {
  const box = useRef(null), stick = useRef(true);
  const onScroll = () => { const el = box.current; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; };
  useEffect(() => { const el = box.current; if (stick.current) el.scrollTo({ top: el.scrollHeight }); }, [messages.length, loading]);
  return (
    <div className="chat" ref={box} onScroll={onScroll}>
      <div className="chat-in" aria-live="polite">
        {messages.map((m) => <Message key={m.id} message={m} />)}
        {loading && <div className="msg bot"><Logo size={26} /><div className="typing" role="status" aria-label="AskBot is responding"><span /><span /><span /></div></div>}
      </div>
    </div>
  );
}
