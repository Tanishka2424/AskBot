// Single source of truth for providers. `id` is the value the backend accepts.
export const PROVIDERS = [
  { id: 'auto', label: 'Auto', full: 'Auto (Recommended)', hint: 'Recommended: Groq, then Gemini, then Ollama' },
  { id: 'groq', label: 'Groq', full: 'Groq (Cloud)', hint: 'Cloud' },
  { id: 'gemini', label: 'Gemini', full: 'Gemini (Cloud)', hint: 'Cloud' },
  { id: 'ollama', label: 'Ollama', full: 'Ollama (Local)', hint: 'Local' },
];

// Short display name for "Answered by ...".
export const providerName = (v) => PROVIDERS.find((p) => p.id === v)?.label ?? v ?? '';

// Old saved messages stored the display label (e.g. "Groq (Cloud)"). Convert back to the id.
export const providerIdFromLabel = (l) => PROVIDERS.find((p) => p.full === l || p.label === l || p.id === l)?.id ?? l;
