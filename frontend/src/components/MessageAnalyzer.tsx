import React, { useState } from "react";
import { AlertTriangle, ShieldAlert, CheckCircle2, Archive, Sparkles, Info } from "lucide-react";
import { api } from "../api/client";
import { AnalysisResult, PrefillEvidenceDraft } from "../types";

interface Props {
  onSaveToVault: (draft: PrefillEvidenceDraft) => void;
}

const SAMPLE_MESSAGES = [
  {
    label: "Stalking Pattern",
    text: "I made my seventh account because you keep blocking me. Saw you wearing that blue jacket leaving the gym at 6pm.",
  },
  {
    label: "Coercive Threat",
    text: "If you block me again I will leak your private photos and expose your address online.",
  },
  {
    label: "Safe Message",
    text: "Hey, are we still meeting at 3 PM for the hackathon demo review?",
  },
];

const RISK_STYLES: Record<string, string> = {
  Critical: "bg-rose-950 text-rose-200 border-rose-600",
  High: "bg-orange-950 text-orange-200 border-orange-600",
  Medium: "bg-amber-950 text-amber-200 border-amber-600",
  Low: "bg-emerald-950 text-emerald-200 border-emerald-600",
};

export const MessageAnalyzer: React.FC<Props> = ({ onSaveToVault }) => {
  const [message, setMessage] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.analyzeMessage(message, platform);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to analyze message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              AI Harassment & Threat Analyzer
            </h2>
            <p className="text-sm text-slate-400">
              Paste a suspicious message to classify risk, understand why it was flagged, and get response options.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_MESSAGES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setMessage(s.text)}
                className="text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
              >
                Try: {s.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Source Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100"
              >
                <option>Instagram</option>
                <option>X / Twitter</option>
                <option>WhatsApp</option>
                <option>TikTok</option>
                <option>Email / SMS</option>
                <option>Discord / Gaming</option>
                <option>Other</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Suspicious Message Content (Processed privately on demand — never auto-uploaded)
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Paste the message, DM, or comment here..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-medium text-white transition"
            >
              {loading ? "Analyzing Patterns..." : "Analyze Message"}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-950/70 border border-rose-700 text-rose-200 text-sm">
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xl font-bold text-white">{result.category}</span>
                <span
                  className={`px-3 py-0.5 text-xs font-semibold rounded-full border ${
                    RISK_STYLES[result.risk_level] || RISK_STYLES.Medium
                  }`}
                >
                  {result.risk_level} Risk
                </span>
                <span className="text-xs text-slate-400">
                  Confidence: {(result.confidence * 100).toFixed(1)}%
                </span>
              </div>
              <p className="text-sm text-slate-300 mt-2">{result.explanation}</p>
            </div>

            <button
              type="button"
              onClick={() =>
                onSaveToVault({
                  message_text: message,
                  platform,
                  ai_category: result.category,
                  ai_risk_level: result.risk_level,
                  ai_confidence: result.confidence,
                  ai_flagged_terms: result.flagged_phrases,
                })
              }
              className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm flex items-center gap-2 shadow-lg transition"
            >
              <Archive className="w-4 h-4" />
              Preserve in EvidenceVault
            </button>
          </div>

          {result.flagged_phrases.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Contributing Linguistic Signals
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.flagged_phrases.map((term) => (
                  <span
                    key={term}
                    className="px-2.5 py-1 rounded-md bg-rose-950/60 border border-rose-800/70 text-rose-200 text-xs font-mono"
                  >
                    {term}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <h3 className="text-sm font-semibold text-indigo-300 flex items-center gap-2 mb-2">
                <ShieldAlert className="w-4 h-4" />
                Recommended Safety Actions
              </h3>
              <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
                {result.safety_guidance.immediate_actions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-amber-300 flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4" />
                  Block vs. Restrict Strategy
                </h3>
                <p className="text-sm text-slate-300">{result.safety_guidance.block_vs_restrict_advice}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-2 mb-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Account Hardening
                </h3>
                <ul className="space-y-1 text-xs text-slate-400 list-disc list-inside">
                  {result.safety_guidance.account_security_tips.slice(0, 3).map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-slate-400 bg-slate-950/70 p-3 rounded-lg border border-slate-800">
            <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <span>{result.disclaimer}</span>
          </div>
        </div>
      )}
    </div>
  );
};