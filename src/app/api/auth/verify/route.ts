import { NextRequest, NextResponse } from "next/server";
import { verifyToken, createToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  const slug = req.nextUrl.searchParams.get("slug");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!token || !slug) {
    return NextResponse.redirect(`${appUrl}/dashboard/${slug || ""}?error=invalid`);
  }

  const payload = verifyToken(token);

  if (!payload) {
    return NextResponse.redirect(
      `${appUrl}/dashboard/${encodeURIComponent(slug)}?error=expired`
    );
  }

  // Create a long-lived session token (7 days)
  const sessionToken = createToken(payload.email);

  const response = NextResponse.redirect(
    `${appUrl}/dashboard/${encodeURIComponent(slug)}`
  );

  response.cookies.set("wlp_session", sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return response;
}
