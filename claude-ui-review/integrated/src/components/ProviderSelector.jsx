import { PROVIDERS } from '../lib/providers';

// Segmented control on desktop, native <select> on phones. A manual choice is never overridden here;
// automatic fallback for "Auto" happens in the FastAPI backend.
export default function ProviderSelector({ value, onChange }) {
  return (
    <>
      <div className="seg" role="group" aria-label="AI provider">
        {PROVIDERS.map((p) => (
          <button key={p.id} className={value === p.id ? 'on' : ''} aria-pressed={value === p.id} title={p.hint} onClick={() => onChange(p.id)}>{p.label}</button>
        ))}
      </div>
      <select className="seg-select" value={value} onChange={(e) => onChange(e.target.value)} aria-label="AI provider">
        {PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.full}</option>)}
      </select>
    </>
  );
}
