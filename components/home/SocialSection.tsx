import { buttonVariants } from "@/components/ui/button";
import { InstagramEmbeds } from "@/components/home/InstagramEmbeds";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

/*
 * FUTURO (Opción 2):
 * (Behold, Elfsight, etc.) que se actualiza solo cuando se publican nuevas cosas tanto en facbook como en instagram. 
 */

export function SocialSection() {
  const fbSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    SITE.social.facebook
  )}&tabs=timeline&width=500&height=560&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`;

  return (
    <section id="redes" className="bg-muted/40 py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-purple-600">
          Comunidad
        </p>
        <h2 className="mb-8 text-3xl font-bold tracking-tight">Síguenos en redes</h2>

        <div className="grid gap-8 md:grid-cols-2">
          {/* ---------- Facebook ---------- */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Facebook</h3>

            {/* OPCIÓN 2: aquí iría el widget externo de Facebook */}
            {SITE.facebookPosts.length > 0 ? (
              <div className="h-[560px] space-y-3 overflow-y-auto rounded-xl border bg-background p-3">
                {SITE.facebookPosts.map((url) => (
                  <iframe
                    key={url}
                    title="Publicación de Facebook"
                    src={`https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(
                      url
                    )}&width=500&show_text=true`}
                    className="mx-auto block h-[500px] w-full max-w-[500px]"
                    loading="lazy"
                    allow="encrypted-media"
                  />
                ))}
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border bg-background">
                <iframe
                  title="Publicaciones de Facebook"
                  src={fbSrc}
                  className="h-[560px] w-full"
                  loading="lazy"
                  allow="encrypted-media"
                />
              </div>
            )}

            <a
              href={SITE.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Ir a nuestra página
            </a>
          </div>

          {/* ---------- Instagram ---------- */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Instagram</h3>

            {/* OPCIÓN 2: aquí iría el widget externo de Instagram */}
            {SITE.instagramPosts.length > 0 ? (
              <InstagramEmbeds posts={SITE.instagramPosts} />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-xl border bg-background p-6 text-center text-sm text-muted-foreground">
                Mira nuestras fotos y historias en Instagram.
              </div>
            )}

            <a
              href={SITE.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Ir a nuestro perfil
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}