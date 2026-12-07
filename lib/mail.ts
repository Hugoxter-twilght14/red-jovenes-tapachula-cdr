import { Resend } from "resend";

const FROM = process.env.EMAIL_FROM ?? "RED Jóvenes <onboarding@resend.dev>";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );

export async function sendVerificationEmail(opts: {
  to: string;
  name: string;
  token: string;
  callbackUrl?: string;
}) {
  const params = new URLSearchParams({ token: opts.token });
  if (opts.callbackUrl) params.set("callbackUrl", opts.callbackUrl);
  const link = `${APP_URL}/verificar?${params.toString()}`;

  // Sin API key (desarrollo): se imprime el link en la terminal
  if (!process.env.RESEND_API_KEY) {
    console.log(`\n[DEV] Link de verificación para ${opts.to}:\n${link}\n`);
    return;
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: FROM,
    to: opts.to,
    subject: "Confirma tu correo - RED Jóvenes",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px">
        <h2 style="color:#7e22ce">¡Hola ${escapeHtml(opts.name)}!</h2>
        <p>Gracias por registrarte en RED Jóvenes CDR Tapachula.</p>
        <p>Confirma tu correo para activar tu cuenta. Este enlace es válido por <b>1 hora</b>.</p>
        <p style="margin:28px 0">
          <a href="${link}" style="background:#7e22ce;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">
            Confirmar mi correo
          </a>
        </p>
        <p style="font-size:12px;color:#666">Si no creaste esta cuenta, ignora este mensaje.</p>
      </div>`,
  });

  if (error) throw new Error(error.message);
}