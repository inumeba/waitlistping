import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { createMagicToken } from "@/lib/auth";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  try {
    const { email, slug } = await req.json();

    if (!email || !slug) {
      return NextResponse.json(
        { error: "Email et slug requis." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Email invalide." },
        { status: 400 }
      );
    }

    // Verify this email owns at least one waitlist with this slug
    const { data: waitlist } = await supabase
      .from("waitlists")
      .select("id, name")
      .eq("slug", slug)
      .eq("creator_email", email)
      .single();

    if (!waitlist) {
      // Don't reveal if the waitlist exists — always return success
      return NextResponse.json({ success: true });
    }

    const token = createMagicToken(email);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const magicLink = `${appUrl}/api/auth/verify?token=${encodeURIComponent(token)}&slug=${encodeURIComponent(slug)}`;

    await resend.emails.send({
      from: "WaitlistPing <onboarding@resend.dev>",
      to: email,
      subject: `🔐 Accès au dashboard de ${waitlist.name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="color: #6d28d9; font-size: 24px;">Accédez à votre dashboard</h1>
          <p style="color: #374151; font-size: 16px; line-height: 1.6;">
            Cliquez sur le bouton ci-dessous pour accéder au dashboard de <strong>${escapeHtml(waitlist.name)}</strong>.
          </p>
          <p style="color: #9ca3af; font-size: 14px;">Ce lien expire dans 15 minutes.</p>
          <a href="${magicLink}" style="display: inline-block; margin-top: 20px; padding: 12px 24px; background-color: #7c3aed; color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">
            Ouvrir mon dashboard →
          </a>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 40px;">
            Si vous n'avez pas demandé cet accès, ignorez cet email.
          </p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[Magic Link] Error:", err);
    return NextResponse.json(
      { error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
