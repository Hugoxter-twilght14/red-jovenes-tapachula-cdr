"use client";

import { useState } from "react";
import { Banknote, CreditCard, Info, MessageCircle, Phone } from "lucide-react";
import { PayButton } from "@/components/events/PayButton";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

type Method = "card" | "cash";

const OPTIONS = [
  { id: "card", label: "Tarjeta o transferencia", Icon: CreditCard },
  { id: "cash", label: "Efectivo", Icon: Banknote },
] as const;

export function PaymentOptions({ registrationId }: { registrationId: string }) {
  const [method, setMethod] = useState<Method>("card");

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Método de pago" className="grid grid-cols-2 gap-2">
        {OPTIONS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={method === id}
            onClick={() => setMethod(id)}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-center text-sm font-medium transition",
              method === id
                ? "border-purple-600 bg-purple-50 text-purple-800"
                : "border-border hover:bg-muted"
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </button>
        ))}
      </div>

      {method === "card" ? (
        <div className="space-y-3">
          <PayButton registrationId={registrationId} />
          <p className="text-center text-xs text-muted-foreground">
            Pago seguro con Stripe. Al confirmarse el pago recibirás tu QR por correo.
          </p>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="flex gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Para pagar en efectivo, <b>contacta al staff</b> o <b>acércate al lugar de
              inscripciones el día del evento</b>. Tu lugar no queda confirmado hasta que el
              staff registre tu pago. Entonces recibirás tu QR por correo.
            </span>
          </p>
          <div className="flex flex-wrap gap-3 pl-6">
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-1.5 font-medium underline"
            >
              <Phone className="h-4 w-4" />
              {SITE.phone}
            </a>
            {SITE.whatsapp && (
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium underline"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}