import { useEffect, useMemo, useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Welcome from './components/Welcome';
import MessageList from './components/MessageList';
import Composer from './components/Composer';
import useConversations from './hooks/useConversations';
import useChat from './hooks/useChat';
import useBackendHealth from './hooks/useBackendHealth';
import { getPeriod } from './lib/time';

export default function App() {
// DEMO MODE: Uncomment one line to preview a time.
// const period = 'morning';
// const period = 'afternoon';
//const period = 'evening';
//const period = 'night';

const period = useMemo(() => getPeriod(), []);

const [panelOpen, setPanelOpen] = useState(() => window.innerWidth >= 1100);  


  const [provider, setProvider] = useState(() => localStorage.getItem('askbot.provider') || 'auto');
  const [draft, setDraft] = useState('');
  const status = useBackendHealth();
  const convs = useConversations();
  const { send, isLoading } = useChat({ active: convs.active, create: convs.create, addMessage: convs.addMessage, provider });
  const loading = isLoading(convs.active?.id); // only the conversation you are looking at

useEffect(() => {
  try {
    localStorage.setItem('askbot.provider', provider);
  } catch (error) {
    console.warn('Could not save provider preference:', error);
  }
}, [provider]);

  const submit = () => { if (!draft.trim() || loading) return; const t = draft; setDraft(''); send(t); };
  const composer = <Composer value={draft} onChange={setDraft} onSend={submit} disabled={loading} autoFocus={window.innerWidth >= 768} />;
  const messages = convs.active?.messages ?? [];

  return (
    <div className="app" data-period={period}>
      <Sidebar open={panelOpen} onToggle={setPanelOpen} conversations={convs.conversations} activeId={convs.active?.id}
        onSelect={convs.select} onNew={convs.startNew} onRename={convs.rename} onRemove={convs.remove} />
      <div className="main">
        <Header title={messages.length ? convs.active.title : ''} status={status} onMenu={() => setPanelOpen(true)} provider={provider} onProvider={setProvider} />
        {messages.length
          ? <><MessageList messages={messages} loading={loading} /><div className="dock"><div className="dock-in">{composer}</div></div></>
          : <Welcome period={period} composer={composer} onPick={setDraft} />}
      </div>
    </div>
  );
}
