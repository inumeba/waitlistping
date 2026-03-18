import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    // Test connexion + vérifier que la table waitlists existe
    const { data: waitlists, error: wErr } = await supabase
      .from("waitlists")
      .select("id")
      .limit(1);

    if (wErr) {
      return NextResponse.json({
        status: "error",
        message: "Table 'waitlists' introuvable. Exécutez le script SQL.",
        detail: wErr.message,
      }, { status: 500 });
    }

    // Test table subscribers
    const { error: sErr } = await supabase
      .from("subscribers")
      .select("id")
      .limit(1);

    if (sErr) {
      return NextResponse.json({
        status: "error",
        message: "Table 'subscribers' introuvable. Exécutez le script SQL.",
        detail: sErr.message,
      }, { status: 500 });
    }

    return NextResponse.json({
      status: "ok",
      supabase: "connecté",
      tables: {
        waitlists: "ok",
        subscribers: "ok",
      },
      waitlists_count: waitlists?.length ?? 0,
    });
  } catch {
    return NextResponse.json({
      status: "error",
      message: "Impossible de se connecter à Supabase.",
    }, { status: 500 });
  }
}
