import { useEffect, useState } from 'react';
import { checkHealth } from '../lib/api';

// Backend health only (GET /health). It says nothing about individual providers.
export default function useBackendHealth(intervalMs = 30000) {
  const [status, setStatus] = useState({ state: 'checking', label: 'Checking backend' });
  useEffect(() => {
    let alive = true;
    const run = () => checkHealth()
      .then((d) => alive && setStatus(d?.status === 'ok' ? { state: 'online', label: 'Backend online' } : { state: 'offline', label: `Backend: ${d?.status ?? 'unknown'}` }))
      .catch(() => alive && setStatus({ state: 'offline', label: 'Backend unavailable' }));
    run();
    const t = setInterval(run, intervalMs);
    return () => { alive = false; clearInterval(t); };
  }, [intervalMs]);
  return status;
}
