"use client";

import { useState } from "react";

interface Props {
  waitlistId: string;
  subscriberCount: number;
}

export default function LaunchButton({ waitlistId, subscriberCount }: Props) {
  const [loading, setLoading] = useState(false);
  const [launched, setLaunched] = useState(false);
  const [notified, setNotified] = useState(0);
  const [error, setError] = useState("");

  async function handleLaunch() {
    if (!confirm(`Lancer et notifier ${subscriberCount} inscrit(s) ? Cette action est irréversible.`)) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/launch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          waitlist_id: waitlistId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }

      setLaunched(true);
      setNotified(data.notified);
    } catch {
      setError("Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  if (launched) {
    return (
      <div className="bg-green-50 rounded-xl p-6 border border-green-100 text-center">
        <div className="text-3xl mb-2">🚀</div>
        <h3 className="text-xl font-semibold text-green-700 mb-1">Lancé avec succès !</h3>
        <p className="text-green-600">
          {notified} personne(s) notifiée(s) par email.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-violet-50 rounded-xl p-6 border border-violet-100">
      <h3 className="font-semibold text-violet-700 mb-2">Prêt à lancer ?</h3>
      <p className="text-sm text-violet-500 mb-4">
        Un email sera envoyé à vos {subscriberCount} inscrit(s).
      </p>
      <button
        onClick={handleLaunch}
        disabled={loading}
        className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-lg transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
      >
        {loading ? "Envoi en cours..." : "🚀 Lancer et notifier tout le monde"}
      </button>
      {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
    </div>
  );
}
