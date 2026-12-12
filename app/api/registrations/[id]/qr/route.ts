import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { qrDataUrl } from "@/lib/qr";
import { formatDateRange, formatTime } from "@/lib/format";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;
  const reg = await prisma.registration.findFirst({
    where: { id, userId: session.user.id, status: "CONFIRMED" },
    include: { event: true, user: true },
  });
  if (!reg) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  return NextResponse.json(
    {
      qr: await qrDataUrl(reg.qrToken),
      fullName: reg.user?.fullName ?? reg.guestName ?? "",
      eventTitle: reg.event.title,
      dateText: formatDateRange(reg.event.startsAt, reg.event.endsAt),
      timeText: `${formatTime(reg.event.startsAt)} a ${formatTime(reg.event.endsAt)}`,
      location: reg.event.locationName,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}