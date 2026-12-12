import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { isRegistrationOpen } from "@/lib/events";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export async function POST(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const registrationId =
    typeof body?.registrationId === "string" ? body.registrationId : "";

  const reg = await prisma.registration.findUnique({
    where: { id: registrationId },
    include: { event: true, user: true },
  });

  if (!reg || reg.userId !== userId) {
    return NextResponse.json({ error: "Inscripción no encontrada" }, { status: 404 });
  }
  if (reg.status === "CONFIRMED") {
    return NextResponse.json({ error: "Ya estás inscrito a este evento" }, { status: 409 });
  }
  if (reg.status !== "PENDING_PAYMENT" || reg.event.priceCents <= 0) {
    return NextResponse.json({ error: "Esta inscripción no requiere pago" }, { status: 400 });
  }
  if (!isRegistrationOpen(reg.event)) {
    return NextResponse.json(
      { error: "Las inscripciones a este evento ya están cerradas" },
      { status: 400 }
    );
  }

  try {
    const checkout = await getStripe().checkout.sessions.create({
      mode: "payment",
      locale: "es",
      customer_email: reg.user?.email,
      client_reference_id: reg.id,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: reg.event.currency,
            unit_amount: reg.event.priceCents,
            product_data: { name: `Inscripción: ${reg.event.title}` },
          },
        },
      ],
      metadata: { registrationId: reg.id },
      payment_intent_data: { metadata: { registrationId: reg.id } },
      success_url: `${APP_URL}/pago/${reg.id}?status=success`,
      cancel_url: `${APP_URL}/pago/${reg.id}?status=cancelled`,
    });

    if (!checkout.url) throw new Error("Stripe no devolvió URL");

    await prisma.payment.create({
      data: {
        registrationId: reg.id,
        stripeSessionId: checkout.id,
        amountCents: reg.event.priceCents,
        status: "PENDING",
      },
    });

    return NextResponse.json({ url: checkout.url });
  } catch (err) {
    console.error("Error creando sesión de Stripe:", err);
    return NextResponse.json(
      { error: "No pudimos iniciar el pago. Intenta de nuevo en un momento." },
      { status: 502 }
    );
  }
}