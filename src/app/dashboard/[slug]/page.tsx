import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import LaunchButton from "./launch-button";
import CopyLink from "./copy-link";
import DashboardLogin from "./dashboard-login";
import BrandingSettings from "./branding-settings";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
}

export default async function DashboardPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { error } = await searchParams;

  // Check auth cookie
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("wlp_session");
  const payload = sessionCookie ? verifyToken(sessionCookie.value) : null;

  // Not authenticated → show login form
  if (!payload) {
    return <DashboardLogin slug={slug} error={error} />;
  }

  const email = payload.email;

  const { data: waitlist } = await supabase
    .from("waitlists")
    .select("*")
    .eq("slug", slug)
    .eq("creator_email", email)
    .single();

  if (!waitlist) {
    notFound();
  }

  const { data: subscribers, count } = await supabase
    .from("subscribers")
    .select("*", { count: "exact" })
    .eq("waitlist_id", waitlist.id)
    .order("created_at", { ascending: false });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const publicLink = `${appUrl}/w/${waitlist.slug}`;

  return (
    <main className="min-h-screen px-4 py-12 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <a href="/" className="text-sm text-violet-600 hover:text-violet-700 transition">
          ← WaitlistPing
        </a>
      </div>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">{waitlist.name}</h1>
          <p className="text-gray-500">{waitlist.description}</p>
        </div>
        {waitlist.launched ? (
          <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
            Lancé 🚀
          </span>
        ) : (
          <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-sm font-medium">
            En attente
          </span>
        )}
      </div>

      {/* Public link */}
      <div className="bg-gray-50 rounded-xl p-5 mb-8 border border-gray-100">
        <p className="text-sm text-gray-500 mb-2">Lien public de votre waitlist :</p>
        <CopyLink link={publicLink} />
      </div>

      {/* Branding settings */}
      <BrandingSettings
        waitlistId={waitlist.id}
        currentColor={waitlist.primary_color || "#7c3aed"}
        currentLogoUrl={waitlist.logo_url}
        plan={waitlist.plan || "free"}
      />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl p-5 border border-gray-100 text-center">
          <p className="text-3xl font-bold text-violet-600">{count ?? 0}</p>
          <p className="text-sm text-gray-500">Inscrits</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 text-center">
          <p className="text-3xl font-bold text-amber-500">
            {subscribers?.filter((s) => s.referred_by).length ?? 0}
          </p>
          <p className="text-sm text-gray-500">Via parrainage</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 text-center">
          <p className="text-3xl font-bold text-gray-900">
            {waitlist.launched ? "✅" : "⏳"}
          </p>
          <p className="text-sm text-gray-500">
            {waitlist.launched ? "Lancé" : "Pas encore lancé"}
          </p>
        </div>
      </div>

      {/* Launch button */}
      {!waitlist.launched && (
        <LaunchButton
          waitlistId={waitlist.id}
          subscriberCount={count ?? 0}
        />
      )}

      {/* Top referrers */}
      {subscribers && subscribers.filter((s) => s.referral_count > 0).length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            🏆 Top Parrains
          </h2>
          <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
            {[...subscribers]
              .filter((s) => s.referral_count > 0)
              .sort((a, b) => b.referral_count - a.referral_count)
              .slice(0, 10)
              .map((sub, i) => (
                <div key={sub.id} className="px-5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-violet-600 w-6">
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                    </span>
                    <span className="text-gray-700">{sub.email}</span>
                  </div>
                  <span className="text-sm font-medium text-amber-600">
                    {sub.referral_count} parrainage{sub.referral_count > 1 ? "s" : ""}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Subscribers list */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Inscrits ({count ?? 0})
        </h2>
        {subscribers && subscribers.length > 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
            {subscribers.map((sub) => (
              <div key={sub.id} className="px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-gray-700">{sub.email}</span>
                  {sub.referral_count > 0 && (
                    <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-full">
                      {sub.referral_count} ref
                    </span>
                  )}
                  {sub.referred_by && (
                    <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
                      parrainé
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(sub.created_at).toLocaleDateString("fr-FR")}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <p className="text-lg mb-1">Pas encore d&apos;inscrits</p>
            <p className="text-sm">Partagez votre lien pour commencer !</p>
          </div>
        )}
      </div>
    </main>
  );
}
