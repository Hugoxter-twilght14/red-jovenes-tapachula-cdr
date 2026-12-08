import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const now = Date.now();
const at = (offset: number) => new Date(now + offset);
const img = (seed: string) => `https://picsum.photos/seed/${seed}/1200/675`;

const events = [
  {
    slug: "retiro-de-jovenes",
    title: "Retiro de Jóvenes 2026",
    shortDesc: "Tres días de convivencia, alabanza y enseñanza fuera de la ciudad.",
    description:
      "Un retiro para desconectarnos del ruido y conectar con Dios y con nuestros amigos. Incluye hospedaje, alimentos y actividades.",
    imageUrl: img("retiro"),
    startsAt: at(-1 * DAY), // en curso
    endsAt: at(2 * DAY),
    locationName: "Campamento Los Pinos",
    address: "Carretera a Unión Juárez km 12, Tapachula, Chiapas",
    lat: 15.0,
    lng: -92.15,
    priceCents: 35000,
  },
  {
    slug: "noche-de-alabanza",
    title: "Noche de Alabanza",
    shortDesc: "Una noche de música, oración y comunidad. ¡Trae a un amigo!",
    description: "Ven a adorar con nosotros. Entrada libre y cupo abierto.",
    imageUrl: img("alabanza"),
    startsAt: at(3 * DAY),
    endsAt: at(3 * DAY + 3 * HOUR),
    locationName: "Templo CDR Tapachula",
    address: "Tapachula, Chiapas",
    lat: 14.9,
    lng: -92.26,
    priceCents: 0,
  },
  {
    slug: "torneo-deportivo",
    title: "Torneo Deportivo",
    shortDesc: "Fútbol y voleibol por equipos. Premios y convivencia.",
    description: "Arma tu equipo y participa. Habrá snacks y música.",
    imageUrl: img("torneo"),
    startsAt: at(9 * DAY),
    endsAt: at(9 * DAY + 6 * HOUR),
    locationName: "Unidad Deportiva",
    address: "Tapachula, Chiapas",
    lat: 14.91,
    lng: -92.25,
    priceCents: 0,
  },
  {
    slug: "campamento-de-verano",
    title: "Campamento de Verano",
    shortDesc: "Tres días de aventura, retos y noches de fogata.",
    description: "Incluye transporte, hospedaje, alimentos y playera oficial.",
    imageUrl: img("campamento"),
    startsAt: at(20 * DAY),
    endsAt: at(23 * DAY),
    locationName: "Playa Linda",
    address: "Puerto Madero, Tapachula, Chiapas",
    lat: 14.7,
    lng: -92.43,
    priceCents: 80000,
  },
  {
    // Ya terminó: NO debe aparecer en la home
    slug: "conferencia-pasada",
    title: "Conferencia de Liderazgo (pasado)",
    shortDesc: "Este evento ya terminó y no debe mostrarse.",
    description: "Evento de prueba para validar el filtro.",
    imageUrl: img("pasado"),
    startsAt: at(-12 * DAY),
    endsAt: at(-11 * DAY),
    locationName: "Templo CDR Tapachula",
    address: "Tapachula, Chiapas",
    lat: 14.9,
    lng: -92.26,
    priceCents: 0,
  },
];

async function main() {
  for (const e of events) {
    await prisma.event.upsert({
      where: { slug: e.slug },
      update: e,
      create: e,
    });
  }
  
  // Galería de ejemplo
  await prisma.galleryImage.deleteMany();
  await prisma.galleryImage.createMany({
    data: Array.from({ length: 8 }, (_, i) => ({
      url: `https://picsum.photos/seed/galeria${i + 1}/1000/750`,
      caption: `Momento ${i + 1}`,
      position: i,
    })),
  });

  // 12 eventos extra para probar la paginación de "Próximos eventos"
  for (let i = 1; i <= 12; i++) {
    const e = {
      slug: `evento-de-prueba-${i}`,
      title: `Evento de prueba ${i}`,
      shortDesc: "Evento de ejemplo para probar la paginación.",
      description: "Descripción de ejemplo.",
      imageUrl: img(`prueba${i}`),
      startsAt: at((24 + i) * DAY),
      endsAt: at((24 + i) * DAY + 3 * HOUR),
      locationName: "Templo CDR Tapachula",
      address: "Tapachula, Chiapas",
      lat: 14.9,
      lng: -92.26,
      priceCents: i % 3 === 0 ? 15000 : 0,
    };
    await prisma.event.upsert({ where: { slug: e.slug }, update: e, create: e });
  }

  console.log(`${events.length} eventos cargados`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());