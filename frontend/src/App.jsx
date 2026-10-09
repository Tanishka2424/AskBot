
import { useEffect, useState } from "react";
import "./App.css";

const PROVIDERS = [
  { value: "auto", label: "Auto (Recommended)" },
  { value: "groq", label: "Groq (Cloud)" },
  { value: "gemini", label: "Gemini (Cloud)" },
  { value: "ollama", label: "Ollama (Local)" },
];

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [provider, setProvider] = useState("auto");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend request failed");
        }
        return response.json();
      })
      .then((data) => setBackendStatus(data.status))
      .catch(() => setBackendStatus("Backend unavailable"));
  }, []);

  async function sendMessage(event) {
    event.preventDefault();

    const text = message.trim();
    if (!text || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: text },
    ]);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          provider,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "AskBot could not complete your request."
        );
      }

      const providerLabel =
        PROVIDERS.find((item) => item.value === data.provider)?.label ??
        data.provider;

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.response,
          provider: providerLabel,
          fallbackUsed: data.fallback_used,
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "error",
          content: error.message || "Could not connect to AskBot.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app">
      <header className="header">
        <div>
          <h1>AskBot</h1>
          <p>Your AI assistant, powered by multiple providers.</p>
        </div>

        <span className="status">
          Backend: {backendStatus}
        </span>
      </header>

      <section className="chat">
        <div className="chat-toolbar">
          <label htmlFor="provider">Response mode</label>

          <select
            id="provider"
            value={provider}
            onChange={(event) => setProvider(event.target.value)}
            disabled={loading}
          >
            {PROVIDERS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="messages" aria-live="polite">
          {messages.length === 0 && (
            <div className="welcome">
              <h2>What can I help you with?</h2>
              <p>
                Use Auto to try Groq, then Gemini, then Ollama
                when the previous provider fails.
              </p>
            </div>
          )}

          {messages.map((item, index) => (
            <div
              key={`${index}-${item.role}`}
              className={`message ${item.role}`}
            >
              <strong>
                {item.role === "user"
                  ? "You"
                  : item.role === "error"
                    ? "AskBot error"
                    : "AskBot"}
              </strong>

              <p>{item.content}</p>

              {item.role === "assistant" && (
                <div className="message-meta">
                  Answered by {item.provider}
                  {item.fallbackUsed && " · Automatic fallback used"}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <strong>AskBot</strong>
              <p>Thinking...</p>
            </div>
          )}
        </div>

        <form className="composer" onSubmit={sendMessage}>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Message AskBot..."
            aria-label="Your message"
            maxLength={4000}
            rows={2}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading || !message.trim()}
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default App;
