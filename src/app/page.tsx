import { ButtonLink } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { Eyebrow } from "@/components/ui/eyebrow";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cocoa px-6 text-center text-ivory">
      <Eyebrow tone="inherit" className="text-sm tracking-[0.2em]">
        Coming soon
      </Eyebrow>

      <h1 className="mt-4 font-script text-7xl leading-tight font-normal sm:text-8xl">Withlove</h1>
      <Eyebrow tone="inherit" className="mt-1 tracking-[0.4em]">
        by Any
      </Eyebrow>

      <Divider short aria-hidden="true" className="my-8" />

      <Eyebrow tone="inherit" className="leading-loose tracking-[0.4em]">
        Home interiors
        <br />
        inspired by the seasons
      </Eyebrow>

      <p className="mt-8 max-w-md text-lg leading-relaxed text-linen">
        A journal of seasonal decor and quiet, lived-in interiors is on its way.
      </p>

      <ButtonLink
        href="https://www.youtube.com/@withloveany"
        target="_blank"
        rel="noopener noreferrer"
        variant="light"
        className="mt-10"
      >
        Watch on YouTube
      </ButtonLink>

      <p className="mt-12 font-script text-4xl text-brass">With love, Any</p>
    </main>
  );
}
