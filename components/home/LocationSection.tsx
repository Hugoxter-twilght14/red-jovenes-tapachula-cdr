import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { resolveMap } from "@/lib/maps";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export async function LocationSection() {
  const { embedSrc, link } = await resolveMap({
    mapUrl: SITE.mapUrl,
    mapLink: SITE.mapLink,
    fallbackQuery: SITE.mapQuery,
  });

  const social = [
    { label: "Facebook", href: SITE.social.facebook },
    { label: "Instagram", href: SITE.social.instagram },
    { label: "YouTube", href: SITE.social.youtube },
  ];

  return (
    <section id="ubicacion" className="bg-muted/40 py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-purple-600">
          Encuéntranos
        </p>
        <h2 className="mb-8 text-3xl font-bold tracking-tight">Ubicación y contacto</h2>

        <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
          <div className="overflow-hidden rounded-xl border">
            <iframe
              title="Mapa de ubicación"
              src={embedSrc}
              className="h-80 w-full md:h-full md:min-h-[360px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="space-y-5">
            <ul className="space-y-4 text-sm">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-purple-600" />
                <span>
                  {SITE.address}
                  <br />
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-purple-600 hover:underline"
                  >
                    Cómo llegar
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-purple-600" />
                <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="hover:underline">
                  {SITE.phone}
                </a>
              </li>
              {SITE.whatsapp && (
                <li className="flex gap-3">
                  <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-purple-600" />
                  <a
                    href={`https://wa.me/${SITE.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    Escríbenos por WhatsApp
                  </a>
                </li>
              )}
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-purple-600" />
                <a href={`mailto:${SITE.email}`} className="hover:underline">
                  {SITE.email}
                </a>
              </li>
            </ul>

            <div className="flex flex-wrap gap-2">
              {social.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}