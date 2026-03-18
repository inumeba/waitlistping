import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sendLaunchEmail } from "@/lib/email";
import { verifyToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    // Authenticate via cookie
    const sessionCookie = req.cookies.get("wlp_session");
    const payload = sessionCookie ? verifyToken(sessionCookie.value) : null;

    if (!payload) {
      return NextResponse.json(
        { error: "Non authentifié." },
        { status: 401 }
      );
    }

    const { waitlist_id, message } = await req.json();

    if (!waitlist_id) {
      return NextResponse.json(
        { error: "waitlist_id requis." },
        { status: 400 }
      );
    }

    // Verify creator ownership via authenticated email
    const { data: waitlist } = await supabase
      .from("waitlists")
      .select("*")
      .eq("id", waitlist_id)
      .eq("creator_email", payload.email)
      .single();

    if (!waitlist) {
      return NextResponse.json(
        { error: "Waitlist introuvable ou accès non autorisé." },
        { status: 403 }
      );
    }

    if (waitlist.launched) {
      return NextResponse.json(
        { error: "Déjà lancé !" },
        { status: 400 }
      );
    }

    // Mark as launched
    await supabase
      .from("waitlists")
      .update({ launched: true })
      .eq("id", waitlist_id);

    // Get all subscribers
    const { data: subscribers } = await supabase
      .from("subscribers")
      .select("email")
      .eq("waitlist_id", waitlist_id);

    // Send launch emails to all subscribers
    const launchMessage =
      message || `${waitlist.name} est maintenant disponible ! Merci d'avoir attendu.`;

    const emailResults: Array<{ to: string; data?: unknown; error?: unknown }> = [];

    if (subscribers && subscribers.length > 0) {
      for (const sub of subscribers) {
        try {
          const result = await sendLaunchEmail(sub.email, waitlist.name, launchMessage);
          emailResults.push({ to: sub.email, ...result });
        } catch (err) {
          console.error(`[Launch] Email to ${sub.email} failed:`, err);
          emailResults.push({ to: sub.email, error: String(err) });
        }
      }
    }

    return NextResponse.json({
      success: true,
      notified: subscribers?.length ?? 0,
      emailResults,
    });
  } catch {
    return NextResponse.json(
      { error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
