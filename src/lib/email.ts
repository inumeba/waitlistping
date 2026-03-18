import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendLaunchEmail(
  to: string,
  projectName: string,
  message: string
) {
  const { data, error } = await resend.emails.send({
    from: "WaitlistPing <onboarding@resend.dev>",
    to,
    subject: `🚀 ${projectName} vient de lancer !`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="color: #6d28d9; font-size: 24px;">🚀 ${escapeHtml(projectName)} est lancé !</h1>
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">
          ${escapeHtml(message)}
        </p>
        <p style="color: #9ca3af; font-size: 14px; margin-top: 40px;">
          Envoyé via WaitlistPing
        </p>
      </div>
    `,
  });
  if (error) {
    console.error("[Resend] Launch email error:", JSON.stringify(error));
  } else {
    console.log("[Resend] Launch email sent:", data);
  }
  return { data, error };
}

export async function sendWelcomeEmail(to: string, projectName: string) {
  const { data, error } = await resend.emails.send({
    from: "WaitlistPing <onboarding@resend.dev>",
    to,
    subject: `✅ Inscrit à la waitlist de ${projectName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="color: #6d28d9; font-size: 24px;">Vous êtes sur la liste ! ✅</h1>
        <p style="color: #374151; font-size: 16px; line-height: 1.6;">
          Vous recevrez un email dès que <strong>${escapeHtml(projectName)}</strong> sera lancé.
        </p>
        <p style="color: #9ca3af; font-size: 14px; margin-top: 40px;">
          Envoyé via WaitlistPing
        </p>
      </div>
    `,
  });
  if (error) {
    console.error("[Resend] Welcome email error:", JSON.stringify(error));
  } else {
    console.log("[Resend] Welcome email sent:", data);
  }
  return { data, error };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
