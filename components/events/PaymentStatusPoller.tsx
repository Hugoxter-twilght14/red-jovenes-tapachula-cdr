"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

type State = "waiting" | "done" | "timeout";

export function PaymentStatusPoller({
  registrationId,
  slug,
}: {
  registrationId: string;
  slug: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<State>("waiting");

  useEffect(() => {
    let stopped = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;

    const tick = async () => {
      tries++;
      try {
        const res = await fetch(`/api/registrations/${registrationId}/status`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!stopped && data.status === "CONFIRMED") {
          setState("done");
          return;
        }
      } catch {
        /* se reintenta */
      }
      if (stopped) return;
      if (tries >= 20) {
        setState("timeout");
        return;
      }
      timer = setTimeout(tick, 2000);
    };

    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [registrationId]);

  useEffect(() => {
    if (state !== "done") return;
    const t = setTimeout(() => router.replace(`/eventos/${slug}?qr=1`), 2200);
    return () => clearTimeout(t);
  }, [state, slug, router]);

  if (state === "done") {
    return (
      <div className="space-y-3 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
        <h2 className="text-xl font-semibold">¡Pago confirmado!</h2>
        <p className="text-sm text-muted-foreground">
          Ya estás inscrito. Te llevamos al evento para ver tu QR. También te lo enviamos por correo.
        </p>
        <Link href={`/eventos/${slug}?qr=1`} className={`${buttonVariants()} w-full`}>
          Ir al evento
        </Link>
      </div>
    );
  }

  if (state === "timeout") {
    return (
      <div className="space-y-3 text-center">
        <Clock className="mx-auto h-12 w-12 text-amber-500" />
        <h2 className="text-xl font-semibold">Tu pago aún no se confirma</h2>
        <p className="text-sm text-muted-foreground">
          Si pagaste con tarjeta, puede tardar unos segundos más. Si elegiste OXXO o transferencia, se acredita cuando se recibe el pago. En cuanto se confirme te enviaremos tu QR por correo y lo verás en tu perfil.
        </p>
        <Link href="/perfil" className={`${buttonVariants()} w-full`}>
          Ir a mi perfil
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3 py-6 text-center">
      <Loader2 className="mx-auto h-10 w-10 animate-spin text-purple-600" />
      <h2 className="text-lg font-semibold">Confirmando tu pago...</h2>
      <p className="text-sm text-muted-foreground">No cierres esta página.</p>
    </div>
  );
}