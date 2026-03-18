import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sendWelcomeEmail } from "@/lib/email";
import crypto from "crypto";

function generateReferralCode(): string {
  return crypto.randomBytes(4).toString("hex"); // 8 char hex
}

export async function POST(req: NextRequest) {
  try {
    const { email, waitlist_id, ref } = await req.json();

    if (!email || !waitlist_id) {
      return NextResponse.json(
        { error: "Email et waitlist_id requis." },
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

    // Check waitlist exists and not launched
    const { data: waitlist } = await supabase
      .from("waitlists")
      .select("*")
      .eq("id", waitlist_id)
      .single();

    if (!waitlist) {
      return NextResponse.json(
        { error: "Waitlist introuvable." },
        { status: 404 }
      );
    }

    if (waitlist.launched) {
      return NextResponse.json(
        { error: "Ce produit est déjà lancé !" },
        { status: 400 }
      );
    }

    // Check if already subscribed
    const { data: existing } = await supabase
      .from("subscribers")
      .select("id, referral_code")
      .eq("waitlist_id", waitlist_id)
      .eq("email", email)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "Vous êtes déjà inscrit !", referral_code: existing.referral_code },
        { status: 409 }
      );
    }

    // Validate referral code if provided
    let referredBy: string | null = null;
    if (ref && typeof ref === "string") {
      const { data: referrer } = await supabase
        .from("subscribers")
        .select("id, referral_code")
        .eq("waitlist_id", waitlist_id)
        .eq("referral_code", ref)
        .single();
      if (referrer) {
        referredBy = ref;
      }
    }

    const referralCode = generateReferralCode();

    const { error } = await supabase
      .from("subscribers")
      .insert({
        email,
        waitlist_id,
        referral_code: referralCode,
        referred_by: referredBy,
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Increment referrer's referral_count
    if (referredBy) {
      await supabase.rpc("increment_referral_count", { ref_code: referredBy });
    }

    // Send welcome email
    const emailResult = await sendWelcomeEmail(email, waitlist.name).catch((err) => {
      console.error("[Join] Email send failed:", err);
      return { data: null, error: String(err) };
    });

    // Get position (people with more referrals or same referrals but earlier signup)
    const { count: ahead } = await supabase
      .from("subscribers")
      .select("*", { count: "exact", head: true })
      .eq("waitlist_id", waitlist_id)
      .or("referral_count.gt.0,created_at.lt." + new Date().toISOString())
      .neq("referral_code", referralCode);

    // Get total count
    const { count } = await supabase
      .from("subscribers")
      .select("*", { count: "exact", head: true })
      .eq("waitlist_id", waitlist_id);

    return NextResponse.json({
      success: true,
      count,
      position: (ahead ?? 0) + 1,
      referral_code: referralCode,
      emailStatus: emailResult,
    });
  } catch {
    return NextResponse.json(
      { error: "Erreur serveur." },
      { status: 500 }
    );
  }
}
