import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";
import ReferralStatus from "./referral-status";

interface Props {
  params: Promise<{ slug: string; code: string }>;
}

export default async function ReferralPage({ params }: Props) {
  const { slug, code } = await params;

  const { data: waitlist } = await supabase
    .from("waitlists")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!waitlist) notFound();

  const { data: subscriber } = await supabase
    .from("subscribers")
    .select("*")
    .eq("waitlist_id", waitlist.id)
    .eq("referral_code", code)
    .single();

  if (!subscriber) notFound();

  // Compute position: count subscribers with more referrals, or same referrals but earlier signup
  const { count: ahead } = await supabase
    .from("subscribers")
    .select("*", { count: "exact", head: true })
    .eq("waitlist_id", waitlist.id)
    .or(
      `referral_count.gt.${subscriber.referral_count},and(referral_count.eq.${subscriber.referral_count},created_at.lt.${subscriber.created_at})`
    );

  const { count: total } = await supabase
    .from("subscribers")
    .select("*", { count: "exact", head: true })
    .eq("waitlist_id", waitlist.id);

  // Get list of people referred by this subscriber
  const { data: referred } = await supabase
    .from("subscribers")
    .select("created_at")
    .eq("waitlist_id", waitlist.id)
    .eq("referred_by", code)
    .order("created_at", { ascending: false });

  const position = (ahead ?? 0) + 1;
  const primaryColor = waitlist.primary_color || "#7c3aed";
  const plan = waitlist.plan || "free";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <a href={`/w/${slug}`} className="text-sm transition" style={{ color: primaryColor }}>
            ← {waitlist.name}
          </a>
          <h1 className="text-3xl font-bold tracking-tight mt-4 text-gray-900">
            Votre statut
          </h1>
          <p className="text-gray-500 mt-1">Waitlist de {waitlist.name}</p>
        </div>

        {/* Position card */}
        <div className="rounded-2xl p-8 text-white text-center mb-6" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
          <p className="text-sm opacity-80 mb-1">Votre position</p>
          <p className="text-6xl font-bold">#{position}</p>
          <p className="text-sm opacity-80 mt-2">sur {total ?? 0} inscrits</p>
        </div>

        {/* Referral stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-xl p-5 border border-gray-100 text-center">
            <p className="text-3xl font-bold" style={{ color: primaryColor }}>{subscriber.referral_count}</p>
            <p className="text-sm text-gray-500">Parrainages</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-gray-100 text-center">
            <p className="text-3xl font-bold text-amber-500">
              {subscriber.referral_count > 0 ? `+${subscriber.referral_count}` : "0"}
            </p>
            <p className="text-sm text-gray-500">Places gagnées</p>
          </div>
        </div>

        {/* Referral link */}
        <ReferralStatus
          slug={slug}
          referralCode={code}
          referredList={referred ?? []}
        />
      </div>

      {/* Branding - only shown on free plan */}
      {plan === "free" && (
        <p className="mt-16 text-sm text-gray-300">
          Propulsé par{" "}
          <a href="/" className="text-violet-400 hover:text-violet-500 transition">
            WaitlistPing
          </a>
        </p>
      )}
    </main>
  );
}
