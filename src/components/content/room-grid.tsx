import { useTranslations } from "next-intl";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { FocalImage } from "@/components/ui/focal-image";
import { Link } from "@/i18n/navigation";
import type { LocalizedRoom } from "@/lib/content/types";
import { cn } from "@/lib/utils";

// The container is 1120 px wide at most, with 40 px of padding on each side
// from md and 20 px below it.
const layouts = {
  // The home page: six tiles in one row from lg, three from md, two below.
  compact: {
    grid: "grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-6",
    sizes: [
      "(min-width: 1200px) 167px",
      "(min-width: 1024px) calc((100vw - 200px) / 6)",
      "(min-width: 768px) calc((100vw - 128px) / 3)",
      "calc((100vw - 56px) / 2)",
    ].join(", "),
  },
  // The rooms page, where the tiles are the main content: three larger tiles
  // per row from md, two below.
  large: {
    grid: "grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-14",
    sizes: [
      "(min-width: 1200px) 352px",
      "(min-width: 768px) calc((100vw - 144px) / 3)",
      "calc((100vw - 56px) / 2)",
    ].join(", "),
  },
} as const;

type RoomGridProps = {
  rooms: LocalizedRoom[];
  layout: keyof typeof layouts;
  // Published posts per room key. When given, each tile shows its count.
  postCounts?: Record<string, number>;
  className?: string;
};

// A photo tile for each room, linking to the room's page.
export function RoomGrid({ rooms, layout, postCounts, className }: RoomGridProps) {
  const t = useTranslations("Journal");
  const { grid, sizes } = layouts[layout];

  return (
    <ul className={cn("grid", grid, className)}>
      {rooms.map((room) => (
        <li key={room.key}>
          <Link href={`/rooms/${room.slug}`} className="group block">
            {/* The room's name already labels the link, so the photo is
                decorative. A room without a photo keeps the empty frame. */}
            <div className="relative aspect-square overflow-hidden bg-sand">
              {room.coverImage && (
                <FocalImage
                  src={room.coverImage.src}
                  alt=""
                  focalX={room.coverImage.focalX}
                  focalY={room.coverImage.focalY}
                  sizes={sizes}
                  className="transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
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

            {/* A room with no posts is missing from postCounts. */}
            {postCounts && (
              <span className={eyebrowStyles("muted", "mt-1.5 block text-center")}>
                {t("resultCount", { count: postCounts[room.key] ?? 0 })}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
