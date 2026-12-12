import { prisma } from "@/lib/prisma";
import { sendRegistrationEmail } from "@/lib/mail-registration";

type PaymentInfo = { amountCents: number; currency: string; paidAt: Date };

export async function confirmRegistration(
  registrationId: string,
  payment?: PaymentInfo
) {
  // Solo la primera llamada cambia el estado; las demás no hacen nada
  const { count } = await prisma.registration.updateMany({
    where: { id: registrationId, status: { not: "CONFIRMED" } },
    data: { status: "CONFIRMED" },
  });
  if (count === 0) return { alreadyConfirmed: true };

  const reg = await prisma.registration.findUnique({
    where: { id: registrationId },
    include: { user: true, event: true },
  });
  if (!reg || !reg.user) return { alreadyConfirmed: false };

  try {
    await sendRegistrationEmail({
      to: reg.user.email,
      name: reg.user.fullName,
      qrToken: reg.qrToken,
      event: reg.event,
      payment,
    });
  } catch (err) {
    // La inscripción ya quedó confirmada; el QR sigue disponible en el perfil
    console.error("Error enviando correo de inscripción:", err);
  }

  return { alreadyConfirmed: false };
}