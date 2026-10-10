import Icon from './Icons';
import ProviderSelector from './ProviderSelector';

// `status` = { state: 'checking' | 'online' | 'offline', label } from useBackendHealth.
export default function Header({ title, status, onMenu, provider, onProvider }) {
  return (
    <header className="top">
      <div className="top-l">
        <button className="rb only-mobile" onClick={onMenu} aria-label="Open conversations"><Icon name="list" /></button>
        {title && <h2 className="chat-title">{title}</h2>}
      </div>
      <div className="top-r">
        <span className={`status ${status.state}`} role="status"><span className="dot" /><span className="status-text">{status.label}</span></span>
        <ProviderSelector value={provider} onChange={onProvider} />
      </div>
    </header>
  );
}
