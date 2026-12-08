"use client";

import { useEffect, useState } from "react";
import { Download, Loader2, Printer, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type QrData = {
  qr: string;
  fullName: string;
  eventTitle: string;
  dateText: string;
  timeText: string;
  location: string;
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );

function printTicket(d: QrData) {
  const iframe = document.createElement("iframe");
  Object.assign(iframe.style, {
    position: "fixed",
    right: "0",
    bottom: "0",
    width: "0",
    height: "0",
    border: "0",
  });
  document.body.appendChild(iframe);

  const win = iframe.contentWindow!;
  const doc = win.document;
  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>Entrada</title>
    <style>
      body{font-family:Arial,sans-serif;text-align:center;padding:32px}
      .ticket{max-width:420px;margin:auto;border:2px dashed #7e22ce;border-radius:16px;padding:24px}
      h1{font-size:22px;margin:0 0 4px;color:#7e22ce} h2{font-size:18px;margin:0 0 16px}
      img{width:300px;height:300px} p{margin:4px 0;font-size:14px}
      .small{color:#666;font-size:12px;margin-top:16px}
    </style></head><body>
    <div class="ticket">
      <h1>RED Jóvenes CDR Tapachula</h1>
      <h2>${esc(d.eventTitle)}</h2>
      <img src="${d.qr}" alt="QR" />
      <p><b>${esc(d.fullName)}</b></p>
      <p>${esc(d.dateText)} · ${esc(d.timeText)}</p>
      <p>${esc(d.location)}</p>
      <p class="small">Presenta este código en la entrada. Válido todos los días del evento.</p>
    </div></body></html>`);
  doc.close();

  const go = () => {
    win.focus();
    win.print();
    setTimeout(() => iframe.remove(), 60000);
  };
  const img = doc.querySelector("img");
  if (img && !img.complete) img.onload = go;
  else go();
}

function downloadQr(d: QrData) {
  const a = document.createElement("a");
  a.href = d.qr;
  const name = d.eventTitle
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  a.download = `qr-${name || "evento"}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

type Props = {
  registrationId: string;
  label?: string;
  openOnMount?: boolean;
  variant?: "default" | "outline" | "secondary";
  size?: "default" | "sm" | "lg";
  className?: string;
};

export function QrPreviewModal({
  registrationId,
  label = "Ver mi QR",
  openOnMount = false,
  variant = "outline",
  size = "sm",
  className,
}: Props) {
  const [open, setOpen] = useState(openOnMount);
  const [data, setData] = useState<QrData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open || data) return;
    let cancelled = false;
    fetch(`/api/registrations/${registrationId}/qr`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: QrData) => !cancelled && setData(d))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [open, data, registrationId]);

  const loading = open && !data && !error;

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        onClick={() => {
          setError(false);
          setOpen(true);
        }}
      >
        <QrCode className="mr-2 h-4 w-4" />
        {label}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Tu código QR</DialogTitle>
            <DialogDescription>
              Preséntalo en la entrada. Sirve todos los días del evento.
            </DialogDescription>
          </DialogHeader>

          {loading && (
            <div className="flex h-72 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
          )}

          {error && (
            <p className="py-8 text-center text-sm text-red-600">
              No pudimos cargar tu QR. Intenta de nuevo.
            </p>
          )}

          {data && (
            <div className="space-y-4 text-center">
              <div className="rounded-2xl border-2 border-dashed border-purple-300 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.qr}
                  alt="Código QR de entrada"
                  className="mx-auto h-56 w-56"
                />
                <p className="mt-3 font-semibold">{data.eventTitle}</p>
                <p className="text-sm">{data.fullName}</p>
                <p className="text-xs text-muted-foreground">
                  {data.dateText} · {data.timeText}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => downloadQr(data)}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Descargar
                </Button>
                <Button
                  type="button"
                  className="flex-1"
                  onClick={() => printTicket(data)}
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Imprimir
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}