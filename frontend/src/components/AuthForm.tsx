import React, { useState } from "react";
import { ShieldCheck, Lock } from "lucide-react";
import { api, setToken } from "../api/client";
import { User } from "../types";

interface Props {
  onSuccess: (user: User) => void;
}

export const AuthForm: React.FC<Props> = ({ onSuccess }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = isRegister
        ? await api.register({ email, full_name: fullName, password })
        : await api.login({ email, password });
      setToken(res.access_token);
      onSuccess(res.user);
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950">
      <div className="max-w-md w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">SafeSpace</h1>
            <p className="text-xs text-indigo-300">Your digital safety. Your evidence. Your control.</p>
          </div>
        </div>

        <p className="text-sm text-slate-400 mt-4 mb-6">
          {isRegister
            ? "Create a private vault to analyze suspicious messages and preserve tamper-evident records."
            : "Sign in to access your AI Safety Analyzer and EvidenceVault."}
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-950/70 border border-rose-700 text-rose-200 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Full Name or Alias</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Maya Lin"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-medium text-white flex items-center justify-center gap-2 transition"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Please wait..." : isRegister ? "Create Private Vault" : "Unlock SafeSpace"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError(null);
            }}
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            {isRegister ? "Already have an account? Sign in" : "Need an account? Create a private vault"}
          </button>
        </div>
      </div>
    </div>
  );
};