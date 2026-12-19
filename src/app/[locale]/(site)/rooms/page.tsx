import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { RoomGrid } from "@/components/content/room-grid";
import { CurrentPagePaths } from "@/components/layout/localized-paths-context";
import { Container } from "@/components/ui/container";
import { highlight } from "@/components/ui/highlight";
import { localizedAlternates, localizedPaths } from "@/lib/localized-paths";
import { getPostCountsByRoom } from "@/lib/posts";
import { getRooms } from "@/lib/taxonomy";

const PATHS = localizedPaths({ pathname: "/rooms" });

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Rooms");

  return {
    title: t("metaTitle"),
    description: t("intro"),
    alternates: localizedAlternates(locale, PATHS),
  };
}

// Every room with its number of stories. The Rooms link in the header opens it.
export default async function RoomsPage() {
  const locale = await getLocale();
  const t = await getTranslations("Rooms");
  const [rooms, postCounts] = await Promise.all([getRooms(locale), getPostCountsByRoom(locale)]);

  return (
    <main className="pt-12 pb-20 md:pt-20 md:pb-28">
      <CurrentPagePaths paths={PATHS} />
      <Container>
        <header className="mx-auto max-w-160 text-center">
          <h1 className="text-[2.625rem] md:text-6xl">{t.rich("title", { highlight })}</h1>
          <p className="mt-5 text-lg md:text-xl">{t("intro")}</p>
        </header>

        <RoomGrid rooms={rooms} layout="large" postCounts={postCounts} className="mt-12 md:mt-16" />
      </Container>
    </main>
  );
}
