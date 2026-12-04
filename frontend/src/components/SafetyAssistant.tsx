import React from "react";
import { Shield, ExternalLink, Lock, EyeOff, Camera } from "lucide-react";

export const SafetyAssistant: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-indigo-400" />
          Digital Safety & Evidence Preservation Playbook
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          Practical steps to protect your accounts, capture admissible screenshots, and connect with trusted support.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <Camera className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-sm text-white">1. Capture Complete Context</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Include the sender's username/handle, profile URL, date/time, and full conversation thread in screenshots—not just cropped bubbles.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <EyeOff className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold text-sm text-white">2. Restrict Before Blocking</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Blocking immediately can prompt stalkers to create burner accounts. Restricting or muting keeps incoming messages logged quietly in EvidenceVault.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <Lock className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-sm text-white">3. Lock Down Metadata</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Disable live location sharing, remove workplace/school tags from public bios, and switch 2FA from SMS to an authenticator app.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-base font-semibold text-white mb-4">Trusted Digital Safety & Legal Support</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              name: "Cyber Civil Rights Initiative (CCRI)",
              desc: "24/7 crisis helpline and support for online abuse and non-consensual image sharing.",
              url: "https://cybercivilrights.org",
            },
            {
              name: "OnlineSOS",
              desc: "Step-by-step response toolkits for handling cyberstalking, doxxing, and harassment.",
              url: "https://onlinesos.org",
            },
            {
              name: "Access Now Digital Security Helpline",
              desc: "Rapid-response technical help for securing compromised or targeted accounts.",
              url: "https://www.accessnow.org/help/",
            },
          ].map((res) => (
            <a
              key={res.name}
              href={res.url}
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 transition block"
            >
              <div className="flex items-center justify-between text-indigo-300 font-medium text-sm mb-1">
                <span>{res.name}</span>
                <ExternalLink className="w-4 h-4" />
              </div>
              <p className="text-xs text-slate-400">{res.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};