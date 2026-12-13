import { getTranslations } from "next-intl/server";
import { RoomGrid } from "@/components/content/room-grid";
import { Container } from "@/components/ui/container";
import { highlight } from "@/components/ui/highlight";
import type { LocalizedRoom } from "@/lib/content/types";

const TITLE_ID = "explore-rooms-title";

export async function ExploreRooms({ rooms }: { rooms: LocalizedRoom[] }) {
  const t = await getTranslations("Home.rooms");

  return (
    <section aria-labelledby={TITLE_ID} className="bg-linen py-16 md:py-24">
      <Container>
        <h2 id={TITLE_ID} className="text-center text-[2rem] md:text-[2.625rem]">
          {t.rich("title", { highlight })}
        </h2>

        <RoomGrid rooms={rooms} layout="compact" className="mt-10 md:mt-14" />
      </Container>
    </section>
  );
}
