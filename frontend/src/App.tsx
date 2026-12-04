import React, { useEffect, useState } from "react";
import { ShieldCheck, Sparkles, FolderLock, LifeBuoy, LogOut } from "lucide-react";
import { api, getToken, setToken } from "./api/client";
import { PrefillEvidenceDraft, User } from "./types";
import { AuthForm } from "./components/AuthForm";
import { MessageAnalyzer } from "./components/MessageAnalyzer";
import { EvidenceVault } from "./components/EvidenceVault";
import { SafetyAssistant } from "./components/SafetyAssistant";

type Tab = "analyze" | "vault" | "safety";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("analyze");
  const [prefillDraft, setPrefillDraft] = useState<PrefillEvidenceDraft | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    api
      .me()
      .then((u) => setUser(u))
      .catch(() => setToken(null))
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400">
        Initializing SafeSpace...
      </div>
    );
  }

  if (!user) {
    return <AuthForm onSuccess={(u) => setUser(u)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg text-white tracking-tight">SafeSpace</span>
              <span className="hidden sm:inline text-xs text-slate-400 ml-2">
                Your digital safety. Your evidence. Your control.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">Signed in as {user.full_name}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Module Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("analyze")}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
              activeTab === "analyze"
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            1. AI Harassment Detector
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("vault")}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
              activeTab === "vault"
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            <FolderLock className="w-4 h-4" />
            2. EvidenceVault & Timeline
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("safety")}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
              activeTab === "safety"
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
            }`}
          >
            <LifeBuoy className="w-4 h-4" />
            3. Digital Safety Assistant
          </button>
        </div>

        {activeTab === "analyze" && (
          <MessageAnalyzer
            onSaveToVault={(draft) => {
              setPrefillDraft(draft);
              setActiveTab("vault");
            }}
          />
        )}

        {activeTab === "vault" && (
          <EvidenceVault
            prefillDraft={prefillDraft}
            onClearDraft={() => setPrefillDraft(null)}
          />
        )}

        {activeTab === "safety" && <SafetyAssistant />}
      </main>
    </div>
  );
}