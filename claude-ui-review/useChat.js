import { useCallback, useRef, useState } from 'react';
import { sendChat } from '../lib/api';

// Chat logic only (no JSX). Requests are tracked PER CONVERSATION:
//  - the conversation id is captured before the request starts, so the reply is always saved there,
//    even if the user switches chats or starts a new one while waiting;
//  - one request at a time per conversation; other conversations stay usable.
export default function useChat({ active, create, addMessage, provider }) {
  const [pending, setPending] = useState({});
  const inFlight = useRef(new Set());

  const send = useCallback(async (text) => {
    const message = text.trim();
    if (!message || (active && inFlight.current.has(active.id))) return;

    // Same as before: only user/assistant turns, last 20, as { role, content }. Excludes the new message.
    const history = (active?.messages ?? [])
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-20)
      .map(({ role, content }) => ({ role, content }));

    const id = active?.id ?? create(message); // fixed for the whole request
    inFlight.current.add(id);
    setPending((p) => ({ ...p, [id]: true }));
    addMessage(id, { role: 'user', content: message });
    try {
      const r = await sendChat({ message, provider, history });
      addMessage(id, { role: 'assistant', content: r.content, provider: r.provider, fallbackUsed: r.fallbackUsed, latencySeconds: r.latencySeconds });
    } catch (e) {
      addMessage(id, { role: 'error', content: e.message || 'Could not connect to AskBot.' });
    } finally {
      inFlight.current.delete(id);
      setPending((p) => { const n = { ...p }; delete n[id]; return n; });
    }
  }, [active, create, addMessage, provider]);

  const isLoading = useCallback((id) => Boolean(id && pending[id]), [pending]);
  return { send, isLoading };
}
