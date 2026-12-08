"use client";

import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function PayButton({ registrationId }: { registrationId: string }) {
  const [loading, setLoading] = useState(false);

  async function pay() {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.url) {
        toast.error(data.error ?? "No pudimos iniciar el pago");
        setLoading(false);
        return;
      }
      window.location.href = data.url; // pasa a Stripe Checkout
    } catch {
      toast.error("Error de conexión. Intenta de nuevo.");
      setLoading(false);
    }
  }

  return (
    <Button size="lg" className="w-full" onClick={pay} disabled={loading}>
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Redirigiendo a Stripe...
        </>
      ) : (
        <>
          <Lock className="mr-2 h-4 w-4" />
          Pagar con Stripe
        </>
      )}
    </Button>
  );
}