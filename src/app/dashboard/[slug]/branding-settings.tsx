"use client";

import { useState } from "react";

interface Props {
  waitlistId: string;
  currentColor: string;
  currentLogoUrl: string | null;
  plan: "free" | "pro";
}

const PRESET_COLORS = [
  "#7c3aed", // violet (default)
  "#2563eb", // blue
  "#059669", // green
  "#dc2626", // red
  "#ea580c", // orange
  "#d946ef", // pink
  "#0891b2", // teal
  "#1f2937", // dark
];

export default function BrandingSettings({ waitlistId, currentColor, currentLogoUrl, plan }: Props) {
  const [color, setColor] = useState(currentColor || "#7c3aed");
  const [logoUrl, setLogoUrl] = useState(currentLogoUrl || "");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    setSaving(true);
    setError("");
    setSuccess(false);

    try {
      const res = await fetch("/api/branding", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          waitlist_id: waitlistId,
          primary_color: color,
          logo_url: logoUrl || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError("Erreur de sauvegarde.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">🎨 Personnalisation</h2>

      {/* Color picker */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-2">Couleur principale</label>
        <div className="flex items-center gap-2 flex-wrap">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className="w-8 h-8 rounded-full border-2 transition cursor-pointer"
              style={{
                backgroundColor: c,
                borderColor: color === c ? "#111" : "transparent",
                outline: color === c ? "2px solid #7c3aed" : "none",
                outlineOffset: "2px",
              }}
              title={c}
            />
          ))}
          <div className="flex items-center gap-1 ml-2">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border-0 p-0"
            />
            <span className="text-xs text-gray-400 font-mono">{color}</span>
          </div>
        </div>
      </div>

      {/* Logo URL */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-2">Logo (URL)</label>
        <input
          type="url"
          value={logoUrl}
          onChange={(e) => setLogoUrl(e.target.value)}
          placeholder="https://example.com/logo.png"
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none transition text-gray-900 text-sm"
        />
        <p className="text-xs text-gray-400 mt-1">Laissez vide pour n&apos;afficher aucun logo.</p>
        {logoUrl && (
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-gray-400">Aperçu :</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt="Logo preview"
              className="h-10 w-auto rounded"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        )}
      </div>

      {/* Plan info */}
      <div className="mb-5 p-3 rounded-lg bg-gray-50 border border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-gray-700">
              Plan : {plan === "pro" ? "Pro ✨" : "Gratuit"}
            </span>
            {plan === "free" && (
              <p className="text-xs text-gray-400 mt-0.5">
                Le badge &quot;Propulsé par WaitlistPing&quot; est affiché sur le plan gratuit.
              </p>
            )}
          </div>
          {plan === "free" && (
            <span className="px-3 py-1 text-xs bg-violet-100 text-violet-700 rounded-full font-medium">
              Pro : sans branding
            </span>
          )}
        </div>
      </div>

      {/* Preview */}
      <div className="mb-5">
        <p className="text-sm font-medium text-gray-700 mb-2">Aperçu</p>
        <div className="rounded-xl border border-gray-200 p-6 text-center" style={{ backgroundColor: `${color}08` }}>
          {logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="Logo"
              className="h-12 w-auto mx-auto mb-3 rounded"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          )}
          <div
            className="inline-block px-4 py-1.5 rounded-full text-sm font-medium mb-3"
            style={{ backgroundColor: `${color}20`, color }}
          >
            ⏳ Bientôt disponible
          </div>
          <p className="text-lg font-bold text-gray-900">Mon Produit</p>
          <p className="text-sm text-gray-500 mt-1 mb-3">Description du produit</p>
          <div
            className="inline-block px-6 py-2 rounded-lg text-white text-sm font-semibold"
            style={{ backgroundColor: color }}
          >
            Rejoindre
          </div>
          {plan === "free" && (
            <p className="text-xs text-gray-300 mt-4">Propulsé par WaitlistPing</p>
          )}
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 text-white font-semibold rounded-lg transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          style={{ backgroundColor: color }}
        >
          {saving ? "Sauvegarde..." : "Sauvegarder"}
        </button>
        {success && <span className="text-sm text-green-600">✓ Sauvegardé !</span>}
        {error && <span className="text-sm text-red-500">{error}</span>}
      </div>
    </div>
  );
}
