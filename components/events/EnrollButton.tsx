"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { QrPreviewModal } from "@/components/qr/QrPreviewModal";

type Props = {
  eventId: string;
  slug: string;
  isLoggedIn: boolean;
  free: boolean;
  registrationOpen: boolean;
  registration: { id: string; status: "PENDING_PAYMENT" | "CONFIRMED" | "CANCELLED" } | null;
  autoOpenQr?: boolean;
};

export function EnrollButton({
  eventId,
  slug,
  isLoggedIn,
  free,
  registrationOpen,
  registration,
  autoOpenQr = false,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [justEnrolled, setJustEnrolled] = useState(false);

  const back = encodeURIComponent(`/eventos/${slug}`);

  // 1) Ya inscrito
  if (registration?.status === "CONFIRMED") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-center gap-2 rounded-lg bg-green-50 px-4 py-3 font-semibold text-green-700">
          <CheckCircle2 className="h-5 w-5" />
          Inscrito
        </div>
        <QrPreviewModal
          registrationId={registration.id}
          label="Ver / imprimir mi QR"
          variant="default"
          size="lg"
          className="w-full"
          openOnMount={justEnrolled || autoOpenQr}
        />
      </div>
    );
  }

  // 2) Inscripción creada pero pago pendiente
  if (registration?.status === "PENDING_PAYMENT" && !free) {
    return (
      <Link
        href={`/pago/${registration.id}`}
        className={`${buttonVariants({ size: "lg" })} w-full`}
      >
        Completar pago
      </Link>
    );
  }

  // 3) Cerrado
  if (!registrationOpen) {
    return (
      <Button size="lg" className="w-full" disabled>
        Inscripciones cerradas
      </Button>
    );
  }

  // 4) Sin sesión: pedir cuenta
  if (!isLoggedIn) {
    return (
      <div className="space-y-2">
        <Link
          href={`/registro?callbackUrl=${back}`}
          className={`${buttonVariants({ size: "lg" })} w-full`}
        >
          Inscribirme
        </Link>
        <p className="text-center text-xs text-muted-foreground">
          Necesitas una cuenta.{" "}
          <Link
            href={`/login?callbackUrl=${back}`}
            className="font-medium text-purple-600 hover:underline"
          >
            Ya tengo cuenta
          </Link>
        </p>
      </div>
    );
  }

  // 5) Con sesión: inscribir
  async function enroll() {
    setLoading(true);
    try {
      const res = await fetch(`/api/events/${eventId}/enroll`, { method: "POST" });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.error ?? "No se pudo completar la inscripción");
        return;
      }
      if (data.status === "pending_payment") {
        router.push(`/pago/${data.registrationId}`);
        return;
      }
      setJustEnrolled(true);
      toast.success("¡Inscripción confirmada! Te enviamos tu QR por correo.");
      router.refresh();
    } catch {
      toast.error("Error de conexión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="lg" className="w-full" onClick={enroll} disabled={loading}>
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Procesando...
        </>
      ) : (
        "Inscribirme"
      )}
    </Button>
  );
}