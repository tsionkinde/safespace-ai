export interface User {
  id: number;
  email: string;
  full_name: string;
  created_at: string;
}

export interface SafetyGuidance {
  immediate_actions: string[];
  block_vs_restrict_advice: string;
  account_security_tips: string[];
  support_resources: { name: string; description: string; url: string }[];
}

export interface AnalysisResult {
  category: string;
  risk_level: "Low" | "Medium" | "High" | "Critical";
  confidence: number;
  class_probabilities: Record<string, number>;
  flagged_phrases: string[];
  explanation: string;
  disclaimer: string;
  safety_guidance: SafetyGuidance;
}

export interface EvidenceItem {
  id: number;
  incident_id: number;
  platform: string;
  source_url?: string;
  message_text?: string;
  notes?: string;
  ai_category?: string;
  ai_risk_level?: string;
  ai_confidence?: number;
  ai_flagged_terms?: string[];
  file_name?: string;
  file_mime_type?: string;
  file_sha256?: string;
  record_sha256: string;
  occurred_at: string;
  created_at: string;
}

export interface Incident {
  id: number;
  title: string;
  perpetrator_handle?: string;
  platform: string;
  description?: string;
  status: string;
  highest_risk: string;
  created_at: string;
  updated_at: string;
  evidence_items: EvidenceItem[];
}

export interface PrefillEvidenceDraft {
  message_text: string;
  platform: string;
  ai_category: string;
  ai_risk_level: string;
  ai_confidence: number;
  ai_flagged_terms: string[];
}