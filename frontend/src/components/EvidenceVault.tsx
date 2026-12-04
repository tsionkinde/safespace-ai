import React, { useEffect, useState } from "react";
import {
  FolderLock,
  Plus,
  FileText,
  Download,
  Hash,
  Clock,
  Link as LinkIcon,
  Paperclip,
} from "lucide-react";
import { api } from "../api/client";
import { Incident, PrefillEvidenceDraft } from "../types";

interface Props {
  prefillDraft: PrefillEvidenceDraft | null;
  onClearDraft: () => void;
}

export const EvidenceVault: React.FC<Props> = ({ prefillDraft, onClearDraft }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // New Incident Modal State
  const [showNewIncident, setShowNewIncident] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newHandle, setNewHandle] = useState("");
  const [newPlatform, setNewPlatform] = useState("Instagram");
  const [newDescription, setNewDescription] = useState("");

  // Add Evidence Form State
  const [evPlatform, setEvPlatform] = useState("Instagram");
  const [evUrl, setEvUrl] = useState("");
  const [evText, setEvText] = useState("");
  const [evNotes, setEvNotes] = useState("");
  const [evOccurredAt, setEvOccurredAt] = useState(() => new Date().toISOString().slice(0, 16));
  const [evFile, setEvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadIncidents = async () => {
    setLoading(true);
    try {
      const list = await api.listIncidents();
      setIncidents(list);
      if (list.length > 0 && !selectedIncidentId) {
        setSelectedIncidentId(list[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncidents();
  }, []);

  useEffect(() => {
    if (prefillDraft) {
      setEvText(prefillDraft.message_text);
      setEvPlatform(prefillDraft.platform);
      setStatusMsg(
        `AI analysis (${prefillDraft.ai_category} — ${prefillDraft.ai_risk_level} Risk) attached. Select or create an incident below to seal this record.`
      );
      if (incidents.length === 0) {
        setShowNewIncident(true);
      }
    }
  }, [prefillDraft, incidents.length]);

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await api.createIncident({
      title: newTitle,
      perpetrator_handle: newHandle || undefined,
      platform: newPlatform,
      description: newDescription || undefined,
    });
    setNewTitle("");
    setNewHandle("");
    setNewDescription("");
    setShowNewIncident(false);
    await loadIncidents();
    setSelectedIncidentId(created.id);
  };

  const handlePreserveEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncidentId) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append("incident_id", String(selectedIncidentId));
      fd.append("platform", evPlatform);
      if (evUrl) fd.append("source_url", evUrl);
      if (evText) fd.append("message_text", evText);
      if (evNotes) fd.append("notes", evNotes);
      if (evOccurredAt) fd.append("occurred_at", new Date(evOccurredAt).toISOString());

      if (prefillDraft) {
        fd.append("ai_category", prefillDraft.ai_category);
        fd.append("ai_risk_level", prefillDraft.ai_risk_level);
        fd.append("ai_confidence", String(prefillDraft.ai_confidence));
        fd.append("ai_flagged_terms", JSON.stringify(prefillDraft.ai_flagged_terms));
      }

      if (evFile) {
        fd.append("file", evFile);
      }

      await api.preserveEvidence(fd);
      setEvUrl("");
      setEvText("");
      setEvNotes("");
      setEvFile(null);
      onClearDraft();
      setStatusMsg("Evidence sealed with SHA-256 cryptographic hash and added to timeline.");
      await loadIncidents();
    } catch (err: any) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportReport = async (incident: Incident) => {
    const htmlContent = await api.exportIncidentHtml(incident.id);
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SafeSpace_Incident_${incident.id}_Report.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedIncident = incidents.find((i) => i.id === selectedIncidentId) || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Sidebar: Incidents List */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <FolderLock className="w-5 h-5 text-indigo-400" />
              Incident Case Files
            </h2>
            <button
              type="button"
              onClick={() => setShowNewIncident(!showNewIncident)}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              New Case
            </button>
          </div>

          {showNewIncident && (
            <form
              onSubmit={handleCreateIncident}
              className="mb-4 p-3.5 rounded-xl bg-slate-950 border border-indigo-500/40 space-y-3"
            >
              <input
                type="text"
                required
                placeholder="Case Title (e.g., Repeated IG Burner Harassment)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-white"
              />
              <input
                type="text"
                placeholder="Sender Handle / Account (optional)"
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-white"
              />
              <select
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-slate-900 border border-slate-700 text-white"
              >
                <option>Instagram</option>
                <option>X / Twitter</option>
                <option>WhatsApp</option>
                <option>TikTok</option>
                <option>Email / SMS</option>
                <option>Multiple Platforms</option>
              </select>
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
              >
                Create Case File
              </button>
            </form>
          )}

          {loading ? (
            <p className="text-sm text-slate-400">Loading case files...</p>
          ) : incidents.length === 0 ? (
            <p className="text-sm text-slate-400">
              No incidents yet. Create a case file to begin preserving digital evidence.
            </p>
          ) : (
            <div className="space-y-2">
              {incidents.map((inc) => (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => setSelectedIncidentId(inc.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition ${
                    inc.id === selectedIncidentId
                      ? "bg-indigo-950/40 border-indigo-500"
                      : "bg-slate-950 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-white truncate">{inc.title}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {inc.highest_risk}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1 flex justify-between">
                    <span>{inc.perpetrator_handle || inc.platform}</span>
                    <span>{inc.evidence_items.length} items</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Evidence Submission + Chronological Timeline */}
      <div className="lg:col-span-8 space-y-6">
        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-indigo-950/60 border border-indigo-500/40 text-indigo-200 text-sm">
            {statusMsg}
          </div>
        )}

        {selectedIncident ? (
          <>
            {/* Add Evidence Form */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Log Evidence into: <span className="text-indigo-400">{selectedIncident.title}</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    All records are timestamped and hashed with SHA-256 at ingestion to prove integrity.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleExportReport(selectedIncident)}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4 text-indigo-400" />
                  Export Forensic Report
                </button>
              </div>

              <form onSubmit={handlePreserveEvidence} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Platform</label>
                    <input
                      type="text"
                      required
                      value={evPlatform}
                      onChange={(e) => setEvPlatform(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Incident Date & Time</label>
                    <input
                      type="datetime-local"
                      value={evOccurredAt}
                      onChange={(e) => setEvOccurredAt(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Profile / Post URL</label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={evUrl}
                      onChange={(e) => setEvUrl(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Exact Message / Post Text</label>
                  <textarea
                    rows={3}
                    value={evText}
                    onChange={(e) => setEvText(e.target.value)}
                    placeholder="Paste exact wording before it can be deleted or unsent..."
                    className="w-full px-3 py-2 text-sm rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Attach Screenshot / File (PNG, JPG, PDF)
                    </label>
                    <input
                      type="file"
                      accept="image/*,.pdf,.txt"
                      onChange={(e) => setEvFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Context Notes</label>
                    <input
                      type="text"
                      placeholder="e.g., 3rd burner account used this week"
                      value={evNotes}
                      onChange={(e) => setEvNotes(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-sm font-medium text-white transition"
                  >
                    {submitting ? "Hashing & Storing..." : "Seal Evidence Record"}
                  </button>
                </div>
              </form>
            </div>

            {/* Chronological Incident Timeline */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                Chronological Incident Timeline ({selectedIncident.evidence_items.length})
              </h3>

              {selectedIncident.evidence_items.length === 0 ? (
                <p className="text-sm text-slate-400">No evidence entries recorded in this case yet.</p>
              ) : (
                <div className="space-y-4 border-l-2 border-indigo-500/40 pl-4 ml-2">
                  {selectedIncident.evidence_items.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                            {item.platform}
                          </span>
                          {item.ai_category && (
                            <span className="text-xs px-2 py-0.5 rounded bg-rose-950/70 text-rose-200 border border-rose-800">
                              {item.ai_category} ({item.ai_risk_level})
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(item.occurred_at).toLocaleString()}
                        </span>
                      </div>

                      {item.message_text && (
                        <p className="text-sm text-slate-200 bg-slate-900 p-3 rounded-lg border border-slate-800 whitespace-pre-wrap">
                          {item.message_text}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                        {item.source_url && (
                          <span className="flex items-center gap-1 text-indigo-300">
                            <LinkIcon className="w-3.5 h-3.5" />
                            {item.source_url}
                          </span>
                        )}
                        {item.file_name && (
                          <span className="flex items-center gap-1 text-emerald-300">
                            <Paperclip className="w-3.5 h-3.5" />
                            {item.file_name}
                          </span>
                        )}
                      </div>

                      {item.notes && <p className="text-xs text-slate-400">Note: {item.notes}</p>}

                      <div className="pt-2 border-t border-slate-800/80 text-[11px] font-mono text-slate-500 flex items-center gap-1.5 break-all">
                        <Hash className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        Record SHA-256: {item.record_sha256}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
            Select or create an incident case file on the left to preserve evidence and view its timeline.
          </div>
        )}
      </div>
    </div>
  );
};