import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { PostCard } from "@/components/content/post-card";
import { PostGrid } from "@/components/content/post-grid";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Divider } from "@/components/ui/divider";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SEASONS } from "@/config/site";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

const colors = [
  { name: "Ivory", hex: "#F8F4EE", swatch: "bg-ivory" },
  { name: "Linen", hex: "#EDE5DA", swatch: "bg-linen" },
  { name: "Sand", hex: "#E3D7C3", swatch: "bg-sand" },
  { name: "Oak", hex: "#B08B62", swatch: "bg-oak" },
  { name: "Brass", hex: "#B8955A", swatch: "bg-brass" },
  { name: "Brass light", hex: "#D9B98A", swatch: "bg-brass-light" },
  { name: "Sage", hex: "#8E9B84", swatch: "bg-sage" },
  { name: "Terracotta", hex: "#B5694A", swatch: "bg-terracotta" },
  { name: "Burgundy", hex: "#7A2232", swatch: "bg-burgundy" },
  { name: "Stone", hex: "#6B5E52", swatch: "bg-stone" },
  { name: "Cocoa", hex: "#4A3B32", swatch: "bg-cocoa" },
  { name: "Espresso", hex: "#2F2924", swatch: "bg-espresso" },
];

// A 120 px thumbnail below md, then a third of the container.
const COMPACT_CARD_SIZES =
  "(min-width: 1200px) 347px, (min-width: 768px) calc((100vw - 160px) / 3), 120px";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-sand py-14">
      <Eyebrow className="mb-8">{title}</Eyebrow>
      {children}
    </section>
  );
}

export default async function StyleguidePage() {
  const locale = await getLocale();
  const posts = await getPosts({ locale, limit: 3 });

  return (
    <main className="py-16">
      <Container>
        <h1 className="text-5xl">
          The style <span className="font-script text-7xl font-normal text-accent">guide</span>
        </h1>
        <p className="mt-4 max-w-xl text-stone">
          Colors, type and components of Withlove by Any, in one place.
        </p>

        <Section title="Colors">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {colors.map((color) => (
              <div key={color.name}>
                <div className={`h-20 border border-sand ${color.swatch}`} />
                <p className="mt-3 font-display text-lg">{color.name}</p>
                <p className="text-sm text-stone">{color.hex}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Seasonal accent">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SEASONS.map((season) => (
              <div key={season} data-season={season} className="border border-sand p-6">
                <Eyebrow tone="accent">{season}</Eyebrow>
                <p className="mt-2 font-script text-5xl text-accent">{season}</p>
                <div className="mt-4 flex gap-2">
                  <div className="h-3 flex-1 bg-accent" />
                  <div className="h-3 flex-1 bg-accent-soft" />
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Typography">
          <div className="space-y-8">
            <div>
              <p className="font-script text-6xl text-accent">With love, Any</p>
              <p className="mt-1 text-sm text-stone">
                Script · Pinyon Script · logo, signature, one word
              </p>
            </div>
            <div>
              <h2 className="text-5xl">Heading one</h2>
              <h3 className="mt-3 text-3xl">Heading two</h3>
              <p className="mt-1 text-sm text-stone">Display · Cormorant Garamond 500</p>
            </div>
            <div className="max-w-2xl">
              <p className="text-lg">
                Burgundy velvet, dried hydrangeas and the glow of a candle on the coffee table.
                Small seasonal changes that make a room feel lived in.
              </p>
              <p className="mt-3 font-display text-lg text-stone italic">
                A caption in Cormorant italic.
              </p>
              <p className="mt-1 text-sm text-stone">Body · Source Serif 4</p>
            </div>
          </div>
        </Section>

        <Section title="Components">
          <div className="space-y-10">
            <div className="flex flex-wrap gap-8">
              <Eyebrow tone="accent">Autumn · Living room</Eyebrow>
              <Eyebrow>Nov 28, 2026 · 6 min read</Eyebrow>
            </div>

            <div className="flex flex-wrap gap-4">
              <Button variant="primary">Subscribe</Button>
              <Button>Load more stories</Button>
              <ButtonLink href="/">Back home</ButtonLink>
              <Button disabled>Disabled</Button>
            </div>

            <div className="flex flex-wrap gap-4 bg-cocoa p-8">
              <Button variant="light">On a dark background</Button>
            </div>

            <div className="space-y-6">
              <Divider short />
              <Divider />
            </div>
          </div>
        </Section>

        {/* Empty in locales without translated posts. */}
        {posts.length > 0 && (
          <Section title="Post cards">
            <div className="space-y-14">
              <div>
                <PostGrid posts={posts} />
                <p className="mt-6 text-sm text-stone">PostGrid · excerpt from md</p>
              </div>

              <div>
                <div className="grid gap-6 md:grid-cols-3 md:gap-10">
                  {posts.map((post) => (
                    <PostCard key={post.id} post={post} sizes={COMPACT_CARD_SIZES} compact />
                  ))}
                </div>
                <p className="mt-6 text-sm text-stone">Compact · horizontal below md</p>
              </div>
            </div>
          </Section>
        )}
      </Container>
    </main>
  );
}
