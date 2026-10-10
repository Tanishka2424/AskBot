import { useCallback, useEffect, useMemo, useState } from 'react';
import { providerIdFromLabel } from '../lib/providers';

const KEY = 'askbot.conversations.v1';
const LEGACY_KEY = 'askbot-messages'; // your existing single-chat history; read once, never modified or deleted

const uid = () => crypto.randomUUID?.() ?? String(Date.now() + Math.random());
export const titleFrom = (t) => {
  const s = String(t ?? '').trim().replace(/\s+/g, ' ');
  return s ? (s.length > 40 ? s.slice(0, 40) + '…' : s) : 'New chat';
};

// Message shape: { id, role: 'user'|'assistant'|'error', content, provider?, fallbackUsed?, latencySeconds? }
function migrateLegacy() {
  const old = JSON.parse(localStorage.getItem(LEGACY_KEY));
  if (!Array.isArray(old) || !old.length) return null;
  const id = uid(), now = Date.now();
  const messages = old.map((m) => {
    const out = { id: uid(), role: m?.role, content: String(m?.content ?? '') }; // every message is kept
    if (m?.provider != null) out.provider = providerIdFromLabel(m.provider);
    if (m?.fallbackUsed != null) out.fallbackUsed = Boolean(m.fallbackUsed);
    if (typeof m?.latencySeconds === 'number') out.latencySeconds = m.latencySeconds; // already seconds
    return out;
  });
  const first = old.find((m) => m?.role === 'user');
  return { activeId: id, items: [{ id, title: titleFrom(first?.content), createdAt: now, updatedAt: now, messages }] };
}

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.items)) return d;
  } catch (error) {
    console.warn('Could not load saved conversations:', error);
  }

  try {
    const m = migrateLegacy();
    if (m) return m;
  } catch (error) {
    console.warn('Could not migrate previous chat history:', error);
  }

  return { activeId: null, items: [] };
}

export default function useConversations() {
  const [state, setState] = useState(load);
useEffect(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Could not save conversations:', error);
  }
}, [state]);
  const select = useCallback((id) => setState((s) => ({ ...s, activeId: id })), []);
  const startNew = useCallback(() => setState((s) => ({ ...s, activeId: null })), []); // welcome screen; saved on first send
  const create = useCallback((firstText) => {
    const id = uid(), now = Date.now();
    setState((s) => ({ activeId: id, items: [{ id, title: titleFrom(firstText), createdAt: now, updatedAt: now, messages: [] }, ...s.items] }));
    return id;
  }, []);
  // Always targets a conversation by id, so late responses land in the conversation that asked.
  const addMessage = useCallback((id, msg) => setState((s) => ({
    ...s, items: s.items.map((c) => (c.id === id ? { ...c, updatedAt: Date.now(), messages: [...c.messages, { id: uid(), ...msg }] } : c)),
  })), []);
  const rename = useCallback((id, title) => setState((s) => ({ ...s, items: s.items.map((c) => (c.id === id ? { ...c, title } : c)) })), []);
  const remove = useCallback((id) => setState((s) => ({ activeId: s.activeId === id ? null : s.activeId, items: s.items.filter((c) => c.id !== id) })), []);

  const conversations = useMemo(() => [...state.items].sort((a, b) => b.updatedAt - a.updatedAt), [state.items]);
  const active = state.items.find((c) => c.id === state.activeId) ?? null;
  return { conversations, active, select, startNew, create, addMessage, rename, remove };
}
