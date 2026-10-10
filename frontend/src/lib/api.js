// ALL backend-specific code lives in this file. UI components never call fetch.
// Contract:  POST /chat  { message, provider, history:[{role,content}] }
//            -> { response, provider, fallback_used, latency_seconds }   (latency is in SECONDS)
//            GET  /health -> { status: 'ok' }
const API_URL =
  import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname}:8000`;
export async function checkHealth() {
  const res = await fetch(`${API_URL}/health`);
  if (!res.ok) throw new Error('Health check failed');
  return res.json();
}

export async function sendChat({ message, provider, history }) {
  let res;
  try {
    res = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, provider, history }),
    });
  } catch (error) {
  throw new Error(
    `Could not connect to AskBot. Check that the backend is running at ${API_URL}.`,
    { cause: error }
  );
}
  let data = null;
try {
  data = await res.json();
} catch (error) {
  console.warn('AskBot returned a non-JSON response:', error);
}
  if (!res.ok) throw new Error(typeof data?.detail === 'string' ? data.detail : 'AskBot could not complete your request.');
  if (typeof data?.response !== 'string') throw new Error('AskBot returned an unexpected response.');

  const seconds = Number(data.latency_seconds);
  return {
    content: data.response,
    provider: data.provider, // id: 'groq' | 'gemini' | 'ollama'
    fallbackUsed: Boolean(data.fallback_used),
    latencySeconds: data.latency_seconds != null && Number.isFinite(seconds) ? seconds : undefined,
  };
}
