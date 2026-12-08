import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { confirmRegistration } from "@/lib/registrations";

export const runtime = "nodejs";

async function handlePaid(session: Stripe.Checkout.Session) {
  const payment = await prisma.payment.findUnique({
    where: { stripeSessionId: session.id },
    include: { registration: { include: { event: true } } },
  });

  if (!payment) {
    console.error("[stripe] Pago sin registro local. Sesión:", session.id);
    return;
  }

  const event = payment.registration.event;

  // Seguridad: lo cobrado debe coincidir con lo que esperamos
  if (
    session.amount_total !== payment.amountCents ||
    session.currency?.toLowerCase() !== event.currency.toLowerCase()
  ) {
    console.error(
      `[stripe] REVISAR: monto no coincide. Sesión ${session.id}, cobrado ${session.amount_total} ${session.currency}, esperado ${payment.amountCents} ${event.currency}`
    );
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "FAILED",
        failureReason: `Monto no coincide (cobrado ${session.amount_total})`,
      },
    });
    return;
  }

  if (payment.status !== "SUCCEEDED") {
    const intent = session.payment_intent;
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "SUCCEEDED",
        failureReason: null,
        paymentIntentId: typeof intent === "string" ? intent : (intent?.id ?? null),
      },
    });
  }

  // Idempotente: si ya estaba confirmada no reenvía el correo
  await confirmRegistration(payment.registrationId, {
    amountCents: payment.amountCents,
    currency: event.currency,
    paidAt: new Date(),
  });
}

async function handleFailed(session: Stripe.Checkout.Session, reason: string) {
  await prisma.payment.updateMany({
    where: { stripeSessionId: session.id, status: "PENDING" },
    data: { status: "FAILED", failureReason: reason },
  });
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook no configurado" }, { status: 400 });
  }

  const body = await req.text(); // cuerpo crudo, necesario para validar la firma

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, secret);
  } catch (err) {
    console.error("[stripe] Firma inválida:", err);
    return NextResponse.json({ error: "Firma inválida" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object as Stripe.Checkout.Session;
        // En OXXO/transferencia llega "unpaid" y el pago se confirma después
        if (s.payment_status === "paid") await handlePaid(s);
        break;
      }
      case "checkout.session.async_payment_succeeded":
        await handlePaid(event.data.object as Stripe.Checkout.Session);
        break;
      case "checkout.session.async_payment_failed":
        await handleFailed(
          event.data.object as Stripe.Checkout.Session,
          "El pago no se completó"
        );
        break;
      case "checkout.session.expired":
        await handleFailed(
          event.data.object as Stripe.Checkout.Session,
          "La sesión de pago expiró"
        );
        break;
      case "payment_intent.payment_failed": {
        // Un intento con tarjeta falló; el usuario puede reintentar en la misma sesión
        const pi = event.data.object as Stripe.PaymentIntent;
        const registrationId = pi.metadata?.registrationId;
        if (registrationId) {
          const latest = await prisma.payment.findFirst({
            where: { registrationId, status: "PENDING" },
            orderBy: { createdAt: "desc" },
          });
          if (latest) {
            await prisma.payment.update({
              where: { id: latest.id },
              data: {
                paymentIntentId: pi.id,
                failureReason: pi.last_payment_error?.message ?? "Pago rechazado",
              },
            });
          }
        }
        break;
      }
    }
  } catch (err) {
    console.error("[stripe] Error procesando evento", event.type, err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 }); // Stripe reintenta
  }

  return NextResponse.json({ received: true });
}