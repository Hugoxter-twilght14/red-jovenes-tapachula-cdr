import Image from "next/image";

export function About() {
  return (
    <section className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
      <div className="space-y-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-purple-600">
          Quiénes somos
        </p>
        <h2 className="text-3xl font-bold tracking-tight">
          Un lugar para crecer en fe y amistad
        </h2>
        <p className="text-muted-foreground">
          RED Jóvenes es el grupo de jóvenes de CDR Tapachula. Nos reunimos para
          adorar, aprender, servir y vivir juntos experiencias que marcan la
          vida. Aquí siempre hay un lugar para ti.
        </p>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-lg">
        <Image
          src="https://picsum.photos/seed/red-jovenes/800/600"
          alt="Jóvenes de RED conviviendo"
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}