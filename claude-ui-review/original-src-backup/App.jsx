
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

const PROVIDERS = [
  { value: "auto", label: "Auto (Recommended)" },
  { value: "groq", label: "Groq (Cloud)" },
  { value: "gemini", label: "Gemini (Cloud)" },
  { value: "ollama", label: "Ollama (Local)" },
];

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error("Could not copy code:", error);
    return false;
  }
}

function MarkdownCode({ children, className, ...props }) {
  const [copied, setCopied] = useState(false);
  const code = String(children).replace(/\n$/, "");
  const isBlock = Boolean(className) || String(children).includes("\n");

  if (!isBlock) {
    return <code {...props}>{children}</code>;
  }

  async function handleCopy() {
    const success = await copyToClipboard(code);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }

  return (
    <div className="code-block">
      <div className="code-block-toolbar">
        <span>
          {className?.replace("language-", "") || "Code"}
        </span>
        <button
          type="button"
          className="copy-code-button"
          onClick={handleCopy}
        >
          {copied ? "Copied!" : "Copy code"}
        </button>
      </div>

      <pre>
        <code className={className} {...props}>
          {code}
        </code>
      </pre>
    </div>
  );
}

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [provider, setProvider] = useState("auto");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(() => {
  try {
    const saved = localStorage.getItem("askbot-messages");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
});
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((response) => {
        if (!response.ok) throw new Error("Health check failed");
        return response.json();
      })
      .then((data) => setBackendStatus(data.status))
      .catch(() => setBackendStatus("Backend unavailable"));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  useEffect(() => {
  try {
    localStorage.setItem("askbot-messages", JSON.stringify(messages));
  } catch (error) {
    console.error("Could not save chat history:", error);
  }
  }, [messages]);

  function startNewChat() {
  if (loadingRef.current) return;

  setMessages([]);
  setMessage("");

  try {
    localStorage.removeItem("askbot-messages");
  } catch (error) {
    console.error("Could not clear saved chat:", error);
  }
  }

  async function sendMessage(event) {
    event.preventDefault();

    const text = message.trim();
    if (!text || loadingRef.current) return;

    const history = messages
      .filter(
        (item) =>
          item.role === "user" || item.role === "assistant"
      )
      .slice(-20)
      .map(({ role, content }) => ({ role, content }));

    loadingRef.current = true;
    setLoading(true);
    setMessages((previous) => [
      ...previous,
      { role: "user", content: text },
    ]);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          provider,
          history,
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
        PROVIDERS.find((item) => item.value === data.provider)
          ?.label ?? data.provider;

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.response,
          provider: providerLabel,
          fallbackUsed: data.fallback_used,
          latencySeconds: data.latency_seconds,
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
      loadingRef.current = false;
      setLoading(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();

      if (!loadingRef.current && message.trim()) {
        event.currentTarget.form?.requestSubmit();
      }
    }
  }

  return (
    <main className="app">
      <header className="header">
        <div>
          <h1>AskBot</h1>
          <p>Your AI assistant, powered by multiple providers.</p>
        </div>

        <div className="header-actions">
          <span
            className={`status ${
              backendStatus === "ok" ? "status-online" : ""
            }`}
          >
            Backend: {backendStatus}
          </span>

          <button
            type="button"
            className="new-chat-button"
            onClick={startNewChat}
            disabled={loading}
          >
            + New chat
          </button>
        </div>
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
                Ask a question, continue a conversation, or switch
                providers whenever you need to.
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

              <div className="message-content">
                {item.role === "assistant" ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{ code: MarkdownCode }}
                  >
                    {item.content}
                  </ReactMarkdown>
                ) : (
                  item.content
                )}
              </div>

              {item.role === "assistant" && (
                <div className="message-meta">
                  Answered by {item.provider}
                  {typeof item.latencySeconds === "number" &&
                   ` · ${item.latencySeconds.toFixed(2)} s`}
                  {item.fallbackUsed &&
                   " · Automatic fallback used"}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <strong>AskBot</strong>
              <div className="message-content">Thinking...</div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form className="composer" onSubmit={sendMessage}>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message AskBot... (Enter to send)"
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

        <p className="composer-hint">
          Enter to send · Shift + Enter for a new line
        </p>
      </section>
    </main>
  );
}

export default App;
