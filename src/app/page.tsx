export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#4A3B32] px-6 text-center text-[#F8F4EE]">
      <p className="font-display text-sm tracking-[0.2em] uppercase">Coming soon</p>

      <h1 className="mt-4 font-script text-7xl leading-tight sm:text-8xl">Withlove</h1>
      <p className="mt-1 font-display text-xs tracking-[0.4em] uppercase">by Any</p>

      <div className="my-8 h-px w-16 bg-[#B8955A]" />

      <p className="font-display text-xs leading-loose tracking-[0.4em] uppercase">
        Home interiors
        <br />
        inspired by the seasons
      </p>

      <p className="mt-8 max-w-md font-serif text-lg leading-relaxed text-[#EDE5DA]">
        A journal of seasonal decor and quiet, lived-in interiors is on its way.
      </p>

      <a
        href="https://www.youtube.com/@withloveany"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-10 font-display text-sm tracking-[0.2em] uppercase underline decoration-[#B8955A] underline-offset-8 transition-colors hover:text-[#B8955A]"
      >
        Watch on YouTube
      </a>

      <p className="mt-12 font-script text-4xl text-[#B8955A]">With love, Any</p>
    </main>
  );
}
