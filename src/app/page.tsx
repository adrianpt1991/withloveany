export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8F4EE] px-6 text-center text-[#2F2924]">
      <p className="text-xs tracking-[0.3em] text-[#8A6F45] uppercase">Coming soon</p>

      <h1 className="mt-6 font-serif text-6xl italic">Withlove</h1>
      <p className="mt-2 text-sm tracking-[0.3em] text-[#8A6F45]">by Any</p>

      <div className="my-8 h-px w-16 bg-[#B8955A]" />

      <p className="max-w-md font-serif text-lg leading-relaxed">
        Seasonal decor and quiet, lived-in interiors. A journal is on its way.
      </p>

      <a
        href="https://www.youtube.com/@withloveany"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-10 text-sm underline underline-offset-4 transition-colors hover:text-[#7A2232]"
      >
        Watch on YouTube
      </a>
    </main>
  );
}
