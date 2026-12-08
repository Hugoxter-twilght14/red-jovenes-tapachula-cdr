import { NextResponse } from "next/server";
import crypto from "crypto";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isRegistrationOpen } from "@/lib/events";
import { confirmRegistration } from "@/lib/registrations";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Inicia sesión para inscribirte" }, { status: 401 });
  }

  const { id: eventId } = await params;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.emailVerified) {
    return NextResponse.json({ error: "Confirma tu correo primero" }, { status: 403 });
  }

  const event = await prisma.event.findFirst({
    where: { id: eventId, published: true },
  });
  if (!event) {
    return NextResponse.json({ error: "Evento no encontrado" }, { status: 404 });
  }

  const where = { userId_eventId: { userId, eventId } };
  let registration = await prisma.registration.findUnique({ where });

  if (registration?.status === "CONFIRMED") {
    return NextResponse.json({ status: "confirmed", registrationId: registration.id });
  }

  if (!isRegistrationOpen(event)) {
    return NextResponse.json(
      { error: "Las inscripciones a este evento ya están cerradas" },
      { status: 400 }
    );
  }

  if (!registration) {
    try {
      registration = await prisma.registration.create({
        data: {
          userId,
          eventId,
          status: "PENDING_PAYMENT",
          qrToken: crypto.randomBytes(24).toString("base64url"),
        },
      });
    } catch {
      // Doble clic: otra petición ya la creó
      registration = await prisma.registration.findUnique({ where });
    }
  } else if (registration.status === "CANCELLED") {
    registration = await prisma.registration.update({
      where: { id: registration.id },
      data: { status: "PENDING_PAYMENT" },
    });
  }

  if (!registration) {
    return NextResponse.json({ error: "No se pudo inscribir" }, { status: 500 });
  }

  if (event.priceCents === 0) {
    await confirmRegistration(registration.id);
    return NextResponse.json({ status: "confirmed", registrationId: registration.id });
  }

  return NextResponse.json({
    status: "pending_payment",
    registrationId: registration.id,
  });
}