import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { verifyToken } from "@/lib/auth";

const VALID_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
const MAX_LOGO_URL_LENGTH = 500;

export async function PUT(req: NextRequest) {
  try {
    // Auth check
    const sessionCookie = req.cookies.get("wlp_session");
    if (!sessionCookie) {
      return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
    }
    const payload = verifyToken(sessionCookie.value);
    if (!payload) {
      return NextResponse.json({ error: "Session invalide." }, { status: 401 });
    }

    const { waitlist_id, primary_color, logo_url } = await req.json();

    if (!waitlist_id) {
      return NextResponse.json({ error: "waitlist_id requis." }, { status: 400 });
    }

    // Verify ownership
    const { data: waitlist } = await supabase
      .from("waitlists")
      .select("id, creator_email")
      .eq("id", waitlist_id)
      .eq("creator_email", payload.email)
      .single();

    if (!waitlist) {
      return NextResponse.json({ error: "Waitlist introuvable." }, { status: 404 });
    }

    // Validate color
    const updates: Record<string, string | null> = {};

    if (primary_color !== undefined) {
      if (typeof primary_color !== "string" || !VALID_COLOR_REGEX.test(primary_color)) {
        return NextResponse.json({ error: "Couleur invalide (format #RRGGBB)." }, { status: 400 });
      }
      updates.primary_color = primary_color;
    }

    // Validate logo URL
    if (logo_url !== undefined) {
      if (logo_url === null || logo_url === "") {
        updates.logo_url = null;
      } else {
        if (typeof logo_url !== "string" || logo_url.length > MAX_LOGO_URL_LENGTH) {
          return NextResponse.json({ error: "URL du logo invalide." }, { status: 400 });
        }
        try {
          const parsed = new URL(logo_url);
          if (!["http:", "https:"].includes(parsed.protocol)) {
            return NextResponse.json({ error: "URL du logo invalide." }, { status: 400 });
          }
        } catch {
          return NextResponse.json({ error: "URL du logo invalide." }, { status: 400 });
        }
        updates.logo_url = logo_url;
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Rien à mettre à jour." }, { status: 400 });
    }

    const { error } = await supabase
      .from("waitlists")
      .update(updates)
      .eq("id", waitlist_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, updates });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
