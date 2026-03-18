import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { createToken } from "@/lib/auth";

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

export async function POST(req: NextRequest) {
  try {
    const { name, description, creator_email } = await req.json();

    if (!name || !description || !creator_email) {
      return NextResponse.json(
        { error: "Tous les champs sont requis." },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(creator_email)) {
      return NextResponse.json(
        { error: "Email invalide." },
        { status: 400 }
      );
    }

    const baseSlug = generateSlug(name);
    let slug = baseSlug;
    let attempt = 0;

    // Ensure unique slug
    while (true) {
      const { data: existing } = await supabase
        .from("waitlists")
        .select("id")
        .eq("slug", slug)
        .single();

      if (!existing) break;
      attempt++;
      slug = `${baseSlug}-${attempt}`;
    }

    const { data, error } = await supabase
      .from("waitlists")
      .insert({ name, description, creator_email, slug })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Set session cookie so creator is authenticated immediately
    const token = createToken(creator_email);
    const response = NextResponse.json({ waitlist: data });

    response.cookies.set("wlp_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
