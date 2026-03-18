"use client";

import { useState } from "react";

interface Props {
  slug: string;
  referralCode: string;
  referredList: { created_at: string }[];
}

export default function ReferralStatus({ slug, referralCode, referredList }: Props) {
  const [copied, setCopied] = useState(false);
  const appUrl = typeof window !== "undefined" ? window.location.origin : "";
  const referralLink = `${appUrl}/w/${slug}?ref=${referralCode}`;

  function copyLink() {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      {/* Referral link */}
      <div className="bg-white rounded-xl p-5 border border-gray-100 mb-6">
        <p className="text-sm font-medium text-gray-700 mb-3">
          🔗 Votre lien de parrainage
        </p>
        <div className="flex gap-2">
          <input
            readOnly
            value={referralLink}
            className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 bg-gray-50 truncate"
          />
          <button
            onClick={copyLink}
            className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition cursor-pointer whitespace-nowrap"
          >
            {copied ? "✓ Copié" : "Copier"}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Chaque ami inscrit via ce lien vous fait gagner 1 place dans la file !
        </p>
      </div>

      {/* Referred list */}
      {referredList.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="px-5 py-3 border-b border-gray-50">
            <h3 className="text-sm font-semibold text-gray-700">
              Vos filleuls ({referredList.length})
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {referredList.map((r, i) => (
              <div key={i} className="px-5 py-3 flex items-center justify-between">
                <span className="text-gray-600 text-sm">Filleul #{i + 1}</span>
                <span className="text-xs text-gray-400">
                  {new Date(r.created_at).toLocaleDateString("fr-FR")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
