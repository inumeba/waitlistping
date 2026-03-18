import { supabase } from "@/lib/supabase";
import { notFound } from "next/navigation";
import JoinForm from "./join-form";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string }>;
}

export default async function WaitlistPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { ref } = await searchParams;

  const { data: waitlist } = await supabase
    .from("waitlists")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!waitlist) {
    notFound();
  }

  const { count } = await supabase
    .from("subscribers")
    .select("*", { count: "exact", head: true })
    .eq("waitlist_id", waitlist.id);

  const primaryColor = waitlist.primary_color || "#7c3aed";
  const logoUrl = waitlist.logo_url;
  const plan = waitlist.plan || "free";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg text-center">
        {/* Logo */}
        {logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt={`${waitlist.name} logo`}
            className="h-14 w-auto mx-auto mb-6 rounded"
          />
        )}

        {/* Badge */}
        {waitlist.launched ? (
          <div className="inline-block px-4 py-1.5 rounded-full bg-green-100 text-green-700 text-sm font-medium mb-6">
            🚀 Lancé !
          </div>
        ) : ref ? (
          <div className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-amber-700 text-sm font-medium mb-6">
            👋 Recommandé par un ami
          </div>
        ) : (
          <div
            className="inline-block px-4 py-1.5 rounded-full text-sm font-medium mb-6"
            style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
          >
            ⏳ Bientôt disponible
          </div>
        )}

        {/* Project info */}
        <h1 className="text-4xl font-bold tracking-tight mb-3 text-gray-900">
          {waitlist.name}
        </h1>
        <p className="text-lg text-gray-500 mb-8">{waitlist.description}</p>

        {/* Counter */}
        <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-50 rounded-full mb-8">
          <span className="text-2xl font-bold" style={{ color: primaryColor }}>{count ?? 0}</span>
          <span className="text-gray-500">
            {(count ?? 0) <= 1 ? "personne inscrite" : "personnes inscrites"}
          </span>
        </div>

        {/* Join form or launched message */}
        {waitlist.launched ? (
          <div className="bg-green-50 rounded-2xl p-8 border border-green-100">
            <p className="text-green-700 text-lg font-medium">
              Ce produit est lancé ! 🎉
            </p>
          </div>
        ) : (
          <JoinForm waitlistId={waitlist.id} projectName={waitlist.name} slug={slug} refCode={ref} primaryColor={primaryColor} />
        )}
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
