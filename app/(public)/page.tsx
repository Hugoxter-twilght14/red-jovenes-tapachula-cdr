import { About } from "@/components/home/About";
import { EventsCarousel } from "@/components/home/EventsCarousel";
import { HeroSlider } from "@/components/home/HeroSlider";
import { getActiveEvents } from "@/lib/events";

// Se regenera cada 60 s: los eventos vencidos desaparecen solos
export const revalidate = 60;

export default async function HomePage() {
  const events = await getActiveEvents();

  return (
    <>
      <HeroSlider events={events} />
      <About />
      <EventsCarousel events={events} />
    </>
  );
}