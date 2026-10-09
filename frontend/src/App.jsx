
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [provider, setProvider] = useState("ollama");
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          provider: provider,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const detail =
          typeof data.detail === "string"
            ? data.detail
            : "The request could not be completed.";
        throw new Error(detail);
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.response },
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
          <p>Your AI assistant, with multiple providers.</p>
        </div>

        <span className="status">
          Backend: {backendStatus}
        </span>
      </header>

      <section className="chat">
        <div className="chat-toolbar">
          <label htmlFor="provider">AI provider</label>

          <select
            id="provider"
            value={provider}
            onChange={(event) => setProvider(event.target.value)}
            disabled={loading}
          >
            <option value="ollama">Ollama (Local)</option>
            <option value="gemini">Gemini (Cloud)</option>
          </select>
        </div>

        <div className="messages" aria-live="polite">
          {messages.length === 0 && (
            <div className="welcome">
              <h2>What can I help you with?</h2>
              <p>Choose a provider and send your first message.</p>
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
                    ? "Error"
                    : "AskBot"}
              </strong>
              <p>{item.content}</p>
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
