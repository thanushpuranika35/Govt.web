import { ArrowUp, Bot, LoaderCircle, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/useApp";
import { askGovernanceAssistant } from "../services/geminiTriage";

type Message = {
  id: number;
  role: "citizen" | "assistant";
  text: string;
  source?: "gemini" | "fallback";
  prompt?: string;
};

const SUGGESTIONS = [
  "Which department handles broken streetlights in rural Bantwal?",
  "What photos should I attach for a drainage issue?",
  "Help me describe a water pipeline leak clearly",
];

export function AssistantPage() {
  const { language, geminiConfigured } = useApp();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      text: "Hello! I can help identify a department, prepare a clear complaint, or explain what evidence to include. What would you like help with?",
      source: "fallback",
    },
  ]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async (prompt: string) => {
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;
    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "citizen", text: trimmed },
    ]);
    setQuestion("");
    setLoading(true);
    try {
      const result = await askGovernanceAssistant(trimmed, language);
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: result.answer,
          source: result.source,
          prompt: trimmed,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void ask(question);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="rounded-2xl bg-gradient-to-r from-slate-950 to-emerald-900 p-5 text-white sm:p-7">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-white/10 p-3"><Bot className="h-6 w-6" /></span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-200">Civic guidance</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">AI Governance Assistant</h1>
            <p className="mt-2 text-sm leading-6 text-slate-200">
              Ask in English, ಕನ್ನಡ, or हिन्दी. Get practical guidance for civic reports and next steps.
            </p>
          </div>
        </div>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Sparkles className="h-4 w-4 text-emerald-700" />
            Civic Help Chat
          </div>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${geminiConfigured ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-600"}`}>
            {geminiConfigured ? "Gemini enabled" : "Offline smart guidance"}
          </span>
        </div>

        <div className="max-h-[55vh] min-h-72 space-y-4 overflow-y-auto p-4 sm:p-5" aria-live="polite">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.role === "citizen" ? "justify-end" : "justify-start"}`}>
              <article className={`max-w-[90%] rounded-2xl p-4 sm:max-w-[82%] ${message.role === "citizen" ? "bg-emerald-700 text-white" : "border border-slate-200 bg-slate-50 text-slate-800"}`}>
                <p className="whitespace-pre-wrap text-sm leading-6">{message.text}</p>
                {message.role === "assistant" && message.source && (
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {message.source === "gemini" ? "Gemini response" : "Offline guidance"}
                  </p>
                )}
                {message.role === "assistant" && message.prompt && (
                  <button
                    type="button"
                    onClick={() => navigate("/register", { state: { draft: message.prompt } })}
                    className="mt-3 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                  >
                    Use This in Register Complaint Form
                  </button>
                )}
              </article>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <LoaderCircle className="h-4 w-4 animate-spin" /> Preparing guidance…
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={loading}
                onClick={() => void ask(suggestion)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <label htmlFor="assistant-question" className="sr-only">Ask a civic services question</label>
            <textarea
              id="assistant-question"
              rows={2}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Type your question…"
              className="max-h-32 min-h-12 flex-1 resize-y rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              type="submit"
              disabled={!question.trim() || loading}
              aria-label="Send question"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
