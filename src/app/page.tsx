export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cocoa px-6 text-center text-ivory">
      <p className="font-display text-sm tracking-[0.2em] uppercase">Coming soon</p>

      <h1 className="mt-4 font-script text-7xl leading-tight sm:text-8xl">Withlove</h1>
      <p className="mt-1 font-display text-xs tracking-[0.4em] uppercase">by Any</p>

      <div className="my-8 h-px w-16 bg-brass" />

      <p className="font-display text-xs leading-loose tracking-[0.4em] uppercase">
        Home interiors
        <br />
        inspired by the seasons
      </p>

      <p className="mt-8 max-w-md font-serif text-lg leading-relaxed text-linen">
        A journal of seasonal decor and quiet, lived-in interiors is on its way.
      </p>

      <a
        href="https://www.youtube.com/@withloveany"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-10 font-display text-sm tracking-[0.2em] uppercase underline decoration-brass underline-offset-8 transition-colors hover:text-brass"
      >
        Watch on YouTube
      </a>

      <p className="mt-12 font-script text-4xl text-brass">With love, Any</p>
    </main>
  );
}
