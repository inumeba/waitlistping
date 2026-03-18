"use client";

import { useState } from "react";

interface Props {
  waitlistId: string;
  projectName: string;
  slug: string;
  refCode?: string;
  primaryColor?: string;
}

export default function JoinForm({ waitlistId, projectName, slug, refCode, primaryColor = "#7c3aed" }: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [position, setPosition] = useState<number | null>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const appUrl = typeof window !== "undefined" ? window.location.origin : "";
  const referralLink = referralCode ? `${appUrl}/w/${slug}?ref=${referralCode}` : "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, waitlist_id: waitlistId, ref: refCode || undefined }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        if (data.referral_code) {
          setReferralCode(data.referral_code);
          setSuccess(true);
        }
        return;
      }

      setSuccess(true);
      setCount(data.count);
      setPosition(data.position);
      setReferralCode(data.referral_code);
    } catch {
      setError("Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  function copyLink() {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (success && referralCode) {
    return (
      <div className="rounded-2xl p-8 border text-left" style={{ backgroundColor: `${primaryColor}08`, borderColor: `${primaryColor}30` }}>
        <div className="text-4xl mb-3 text-center">🎉</div>
        <h3 className="text-xl font-semibold mb-2 text-center" style={{ color: primaryColor }}>Vous êtes inscrit !</h3>
        <p className="text-gray-500 text-center mb-6">
          Vous recevrez un email quand <strong>{projectName}</strong> sera lancé.
        </p>

        {/* Position */}
        {position !== null && count !== null && (
          <div className="bg-white rounded-xl p-4 border mb-4 text-center" style={{ borderColor: `${primaryColor}30` }}>
            <p className="text-sm text-gray-500">Votre position dans la file</p>
            <p className="text-3xl font-bold mt-1" style={{ color: primaryColor }}>
              #{position} <span className="text-base font-normal text-gray-400">/ {count}</span>
            </p>
          </div>
        )}

        {/* Referral link */}
        <div className="bg-white rounded-xl p-4 border" style={{ borderColor: `${primaryColor}30` }}>
          <p className="text-sm font-medium text-gray-700 mb-2">
            🔗 Partagez votre lien pour monter dans la file :
          </p>
          <div className="flex gap-2">
            <input
              readOnly
              value={referralLink}
              className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 bg-gray-50 truncate"
            />
            <button
              onClick={copyLink}
              className="px-4 py-2 text-white text-sm font-medium rounded-lg transition cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: primaryColor }}
            >
              {copied ? "✓ Copié" : "Copier"}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Chaque ami inscrit via votre lien vous fait gagner des places !
          </p>
        </div>

        {/* Check status link */}
        <p className="text-center mt-4">
          <a
            href={`/w/${slug}/ref/${referralCode}`}
            className="text-sm underline transition"
            style={{ color: primaryColor }}
          >
            Voir mon statut et mes parrainages →
          </a>
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8"
    >
      <p className="text-gray-600 mb-4">
        Inscrivez-vous pour être notifié au lancement.
      </p>
      <div className="flex gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="votre@email.com"
          className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none transition text-gray-900"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 text-white font-semibold rounded-lg transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          style={{ backgroundColor: primaryColor }}
        >
          {loading ? "..." : "Rejoindre"}
        </button>
      </div>
      {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
    </form>
  );
}
