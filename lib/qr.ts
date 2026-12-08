import QRCode from "qrcode";

/** Prefijo para distinguir nuestros QR de cualquier otro (lo usará el escáner en la Fase 6). */
export const QR_PREFIX = "RJ:";

const options = { width: 600, margin: 2, errorCorrectionLevel: "M" as const };

export const qrPayload = (token: string) => `${QR_PREFIX}${token}`;
export const qrDataUrl = (token: string) =>
  QRCode.toDataURL(qrPayload(token), options);
export const qrBuffer = (token: string) =>
  QRCode.toBuffer(qrPayload(token), options);