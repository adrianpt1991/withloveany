import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/highlight";
import { Link } from "@/i18n/navigation";
import type { LocalizedRoom } from "@/lib/content/types";

const TITLE_ID = "explore-rooms-title";

// Six columns from lg, three from md and two below, with 24 px gaps from md
// and 16 px below. The container is 1120 px wide at most, with 40 px of
// padding on each side from md and 20 px below it.
const TILE_SIZES = [
  "(min-width: 1200px) 167px",
  "(min-width: 1024px) calc((100vw - 200px) / 6)",
  "(min-width: 768px) calc((100vw - 128px) / 3)",
  "calc((100vw - 56px) / 2)",
].join(", ");

export async function ExploreRooms({ rooms }: { rooms: LocalizedRoom[] }) {
  const t = await getTranslations("Home.rooms");

  return (
    <section aria-labelledby={TITLE_ID} className="bg-linen py-16 md:py-24">
      <Container>
        <h2 id={TITLE_ID} className="text-center text-[2rem] md:text-[2.625rem]">
          {t.rich("title", { highlight })}
        </h2>

        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-14 md:grid-cols-3 md:gap-x-6 lg:grid-cols-6">
          {rooms.map((room) => (
            <li key={room.key}>
              <Link href={`/rooms/${room.slug}`} className="group block">
                {/* The room's name already labels the link, so the photo is
                    decorative. A room without a photo keeps the empty frame. */}
                <div className="relative aspect-square overflow-hidden bg-sand">
                  {room.coverImage && (
                    <Image
                      src={room.coverImage.src}
                      alt=""
                      fill
                      sizes={TILE_SIZES}
                      className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
                    />
                  )}
                </div>

                <span
                  className={eyebrowStyles(
                    "inherit",
                    "mt-4 block text-center text-espresso transition-colors group-hover:text-accent",
                  )}
                >
                  {room.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
