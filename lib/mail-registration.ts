import { Resend } from "resend";
import { qrBuffer } from "@/lib/qr";
import { formatDateRange, formatPrice, formatTime } from "@/lib/format";

const FROM = process.env.EMAIL_FROM ?? "RED Jóvenes <onboarding@resend.dev>";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );

type Opts = {
  to: string;
  name: string;
  qrToken: string;
  event: {
    slug: string;
    title: string;
    startsAt: Date;
    endsAt: Date;
    locationName: string;
    address: string;
    priceCents: number;
    currency: string;
  };
  payment?: { amountCents: number; currency: string; paidAt: Date };
};

export async function sendRegistrationEmail(o: Opts) {
  const eventUrl = `${APP_URL}/eventos/${o.event.slug}`;
  const profileUrl = `${APP_URL}/perfil`;

  if (!process.env.RESEND_API_KEY) {
    console.log(
      `\n[DEV] Correo de inscripción para ${o.to} (${o.event.title}). El QR se ve en ${profileUrl}\n`
    );
    return;
  }

  const png = await qrBuffer(o.qrToken);

  const costBlock = o.payment
    ? `<p><b>Pago recibido:</b> ${formatPrice(o.payment.amountCents, o.payment.currency)} el ${formatDateRange(o.payment.paidAt, o.payment.paidAt)}</p>`
    : `<p><b>Costo:</b> ${formatPrice(o.event.priceCents, o.event.currency)}</p>`;

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: FROM,
    to: o.to,
    subject: `Tu inscripción: ${o.event.title}`,
    attachments: [{ filename: "qr-entrada.png", content: png }],
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px">
        <h2 style="color:#7e22ce">¡Listo, ${esc(o.name)}! Estás inscrito</h2>
        <p><b>${esc(o.event.title)}</b></p>
        <p><b>Fecha:</b> ${formatDateRange(o.event.startsAt, o.event.endsAt)}<br/>
           <b>Horario:</b> ${formatTime(o.event.startsAt)} a ${formatTime(o.event.endsAt)}<br/>
           <b>Lugar:</b> ${esc(o.event.locationName)}, ${esc(o.event.address)}</p>
        ${costBlock}
        <p>Adjuntamos tu <b>código QR</b> (archivo <i>qr-entrada.png</i>). Preséntalo, impreso o en tu celular, para validar tu entrada. Sirve todos los días del evento.</p>
        <p>Si lo pierdes, lo recuperas en <a href="${profileUrl}">tu perfil</a>.</p>
        <p style="margin:24px 0"><a href="${eventUrl}" style="background:#7e22ce;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Ver detalles del evento</a></p>
      </div>`,
  });

  if (error) throw new Error(error.message);
}