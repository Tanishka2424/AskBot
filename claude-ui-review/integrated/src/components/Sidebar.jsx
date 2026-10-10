import { useState } from 'react';
import Icon, { Logo } from './Icons';
import { groupByDate } from '../lib/time';

// Slim rail (always visible on desktop) + conversation panel (toggle; drawer on phones).
export default function Sidebar({ open, onToggle, conversations, activeId, onSelect, onNew, onRename, onRemove }) {
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const list = needle ? conversations.filter((c) => c.title.toLowerCase().includes(needle) || c.messages.some((m) => m.content?.toLowerCase().includes(needle))) : conversations;
  const closeIfMobile = () => { if (window.innerWidth < 768) onToggle(false); };
  const run = (fn) => () => { fn(); closeIfMobile(); };

  return (
    <>
      <nav className="rail" aria-label="Main">
        <Logo size={30} />
        <button className="rb accent" onClick={run(onNew)} aria-label="New chat"><Icon name="plus" /></button>
        <button className="rb" onClick={() => onToggle(!open)} aria-expanded={open} aria-controls="panel" aria-label="Conversations"><Icon name="list" /></button>
      </nav>
      <aside id="panel" className={'panel' + (open ? ' open' : '')} aria-label="Conversations">
        <div className="panel-in">
          <div className="panel-head">
            <span className="brand">AskBot</span>
            <button className="rb sm only-mobile" onClick={() => onToggle(false)} aria-label="Close conversations"><Icon name="close" size={16} /></button>
          </div>
          <button className="new" onClick={run(onNew)}><Icon name="plus" size={16} /> New chat</button>
          <label className="search"><Icon name="search" size={16} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" aria-label="Search chats" /></label>
          <div className="groups">
            {groupByDate(list).map(([label, items]) => (
              <div key={label}>
                <div className="grp">{label}</div>
                {items.map((c) => (
                  <div key={c.id} className={'it' + (c.id === activeId ? ' on' : '')}>
                    <button className="it-main" onClick={run(() => onSelect(c.id))} aria-current={c.id === activeId ? 'true' : undefined}>{c.title}</button>
                    <span className="it-acts">
                      <button aria-label={`Rename ${c.title}`} onClick={() => { const t = window.prompt('Rename chat', c.title); if (t?.trim()) onRename(c.id, t.trim()); }}><Icon name="edit" size={14} /></button>
                      <button aria-label={`Delete ${c.title}`} onClick={() => { if (window.confirm('Delete this chat?')) onRemove(c.id); }}><Icon name="trash" size={14} /></button>
                    </span>
                  </div>
                ))}
              </div>
            ))}
            {!list.length && <p className="empty">{needle ? 'No matching chats.' : 'No chats yet. Ask something to start.'}</p>}
          </div>
        </div>
      </aside>
      <div className={'backdrop' + (open ? ' show' : '')} onClick={() => onToggle(false)} />
    </>
  );
}

