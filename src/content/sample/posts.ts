import type { SamplePost } from "./types";

// Sample posts for phase 1, written as Tiptap JSON. In phase 2 they move to
// the database. Kept oldest first on purpose: callers must sort them.
//
// The images in the text name their file (SampleImageNode): the seed adds
// each one to the image library and stores its id instead.
//
// The ids are fixed: the seed script (src/db/seed.ts) upserts posts by id, so
// changing one would add a second copy of that post to the database.

export const posts: SamplePost[] = [
  {
    id: "6c1fe166-bdc8-4392-984f-6e41a35fb1d6",
    type: "article",
    status: "published",
    coverImage: { src: "/images/sample/dried-hydrangeas.jpg", width: 2000, height: 1465 },
    season: "autumn",
    roomKeys: ["living-room", "dining"],
    categoryKey: "seasonal-styling",
    tagKeys: ["hydrangeas", "dried-flowers", "candles"],
    publishedAt: "2026-10-17T09:00:00Z",
    translations: {
      en: {
        title: "Dried hydrangeas: the easiest autumn flowers",
        slug: "dried-hydrangeas-the-easiest-autumn-flowers",
        excerpt: "How I dry them at home and where they look best.",
        coverAlt:
          "Copper-toned hydrangeas in a textured white jug vase between two glass hurricanes with lit pillar candles, on an oak dining table.",
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Every September I wait for the hydrangeas to start fading. The flowers that were blue or pink all summer turn green at the edges, then dusty rose, then a deep copper. That last stage is the one I want, because a hydrangea cut at the right moment keeps its shape and colour for the whole season, and often well past it.",
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "I'm not a florist and I don't own any special tools. This is simply how I do it at home, and why they end up on almost every surface of the flat between October and December.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "When to cut them" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "The trick is patience. Cut them while the petals are still soft and full of water and they wilt within days. Wait until the petals feel slightly papery between your fingers, almost like thin leather. On the plant they will already look a little tired. That is exactly right.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "How I dry them" }],
            },
            {
              type: "orderedList",
              attrs: { start: 1 },
              content: [
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Cut the stems long, early in the morning, and strip off every leaf. The leaves only take water away from the flowers.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Put them in a vase with about two fingers of water, no more.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Leave the vase somewhere out of direct sun and forget about it. The water evaporates slowly and the heads dry as it goes, so they keep a rounder shape than if you hang them upside down.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "After two or three weeks the petals feel light and crisp. They're done.",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "If a stem droops in the first few days, I recut it and start again. Out of a bunch of seven I usually lose one or two, and I've made my peace with that.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Where they look best" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Hydrangeas have big, generous heads, so they need a vase with some weight to it. My favourite is a textured white jug with two small handles. Its plain surface lets the copper tones do all the work.",
                },
              ],
            },
            {
              type: "bulletList",
              content: [
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "On the dining table, between two glass hurricanes with pillar candles. At night the candlelight warms the colour of the petals.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "On the coffee table in the living room, in a round stoneware vase, low enough to talk over.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Laid along the middle of the table with eucalyptus when friends come for dinner, as I did for my ",
                        },
                        {
                          type: "text",
                          text: "autumn table with hydrangeas and pears",
                          marks: [
                            {
                              type: "link",
                              attrs: { href: "/journal/autumn-table-with-hydrangeas-and-pears" },
                            },
                          ],
                        },
                        { type: "text", text: "." },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              type: "blockquote",
              content: [
                {
                  type: "paragraph",
                  content: [
                    {
                      type: "text",
                      text: "A dried hydrangea asks for nothing: no water, no trimming, no fresh bunch every Saturday.",
                    },
                  ],
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Keep them away from steam and damp, so not in the bathroom or next to the kettle, and they will last until spring. When the colour finally fades too far, I crumble the petals into a bowl with a few drops of essential oil. Nothing goes to waste.",
                },
              ],
            },
          ],
        },
      },
    },
  },
  {
    id: "02c9cb8d-3cce-4c23-a3ba-28d99353505a",
    type: "article",
    status: "published",
    coverImage: { src: "/images/sample/kitchen-counter-autumn.jpg", width: 2000, height: 1110 },
    season: "autumn",
    roomKeys: ["kitchen"],
    categoryKey: "room-refresh",
    tagKeys: ["candles", "brass", "wood", "lighting"],
    publishedAt: "2026-10-31T09:00:00Z",
    translations: {
      en: {
        title: "A cozy kitchen for slow autumn mornings",
        slug: "cozy-kitchen-for-slow-autumn-mornings",
        excerpt: "Easy touches that make a simple kitchen feel seasonal.",
        coverAlt:
          "White kitchen with bevelled metro tiles, a brass rail of hanging utensils, a ribbed vase of autumn branches and a lit candle warmer on a grey worktop.",
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Our kitchen is small, white and very practical: grey worktops, black handles, a gas hob and a wall of bevelled tiles. I love it, but on its own it feels a little cold in October, when the mornings get darker and I want to linger over coffee before the day begins.",
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "I didn't change anything big. No paint, no new cabinets. Just a handful of things that bring the warmth back, most of which I already owned.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Warm light in the corner" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "The corner at the end of the worktop gets the least light, so that is where I started. A candle warmer with a fluted glass shade sits on a small wooden base and melts the wax from above, so there is no flame near the tiles. I switch it on while the kettle boils, and within minutes the corner smells of orange peel.",
                },
              ],
            },
            {
              type: "image",
              attrs: {
                src: "/images/sample/kitchen-corner.jpg",
                alt: "A ribbed white vase of autumn branches, a framed pear print and a candle warmer in front of a round wooden board.",
                caption:
                  "My favourite corner: a ribbed vase, a little pear print and the candle warmer.",
                width: 1264,
                height: 1568,
              },
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Behind the warmer I leaned a round wooden board, and in front of the board a small print of a pear in an old gold frame. The board adds the wood the room was missing. The print brings in autumn without a single pumpkin.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Small touches, all within reach" }],
            },
            {
              type: "bulletList",
              content: [
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "A ribbed white vase of branches whose leaves are turning from green to rust. From across the room it reads as autumn straight away.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "A brass rail under the extractor hood, with my measuring cups and a little sieve hanging from it. I use them every day, so they earn their place on the wall.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Glass jars with wooden lids for oats and seeds, standing on a cookbook at the end of the worktop.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Two glass bottles with brass pourers for oil and vinegar, on a small white tray next to the hob.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Floral tea towels in brown and cream, one on the oven door and one over the edge of the sink. Swapping them is the quickest seasonal change I know.",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Watch it come together" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "I filmed the whole kitchen as I set it up, from clearing the worktops to lighting the candle at the end.",
                },
              ],
            },
            {
              type: "youtube",
              attrs: { videoId: "DG5SSlNQHTc" },
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "None of this takes more than an afternoon. Clear everything off, put back only what you love or use every day, then add one source of warm light. Make a coffee and see whether the room still needs anything else. Usually it doesn't.",
                },
              ],
            },
          ],
        },
      },
    },
  },
  {
    id: "9a66c7a1-71b0-4e6c-bcc1-379a33f2b7bf",
    type: "article",
    status: "published",
    coverImage: { src: "/images/sample/autumn-table-detail.jpg", width: 2000, height: 1248 },
    season: "autumn",
    roomKeys: ["dining"],
    categoryKey: "tablescapes",
    tagKeys: ["hydrangeas", "eucalyptus", "candles", "pumpkins", "brass", "linen"],
    publishedAt: "2026-11-21T09:00:00Z",
    translations: {
      en: {
        title: "Setting an autumn table with hydrangeas and pears",
        slug: "autumn-table-with-hydrangeas-and-pears",
        excerpt: "A table that feels gathered, not staged.",
        coverAlt:
          "Autumn table with taper candles in brass holders, a ceramic pumpkin, eucalyptus and dusty pink hydrangeas, and a green pear on a white plate over a woven placemat.",
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Every November I set the Thanksgiving table a few days early, mostly so I can enjoy it for longer. This year I wanted it to look gathered from the garden and the fruit bowl rather than bought for the occasion: hydrangeas, eucalyptus, candles and a pear on every plate. That was the whole idea.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Start with a quiet base" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "I always begin with an oatmeal linen tablecloth. It forgives everything, including the wax that will drip on it later. On top go round water hyacinth placemats, white plates in two sizes and gold cutlery. That base stays the same for most of the year; only the middle of the table changes.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "How I build the centrepiece" }],
            },
            {
              type: "orderedList",
              attrs: { start: 1 },
              content: [
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Lay eucalyptus garlands down the middle of the table first, letting them wander a little instead of running in a straight line.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Tuck hydrangea heads into the greenery in small clusters, mixing dusty pink, rust and the odd green one.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Place a ceramic pumpkin near the centre. One is enough: it anchors the arrangement without turning it into a harvest display.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Add the light: two tall taper candles in slim brass holders, then pillar candles in glass hurricanes along the runner.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Finish each place setting with a pear on the plate and a sage linen napkin tucked underneath.",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              type: "image",
              attrs: {
                src: "/images/sample/autumn-table-detail-2.jpg",
                alt: "The centrepiece from above: a ceramic pumpkin among eucalyptus and hydrangeas, with lit taper and pillar candles.",
                caption:
                  "From above you can see how loose the garland is. Nothing runs in a straight line.",
                width: 2000,
                height: 1104,
                size: "wide",
              },
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "The pears are my favourite part. They cost almost nothing, they look like a still life on the white plates, and at the end of the night everyone takes one home.",
                },
              ],
            },
            { type: "horizontalRule" },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "A few things I've learned" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Keep the centrepiece low enough to see each other over it; only the tapers should rise above eye level. Use unscented candles at the table so they don't compete with the food, and light them ten minutes before anyone sits down. I don't mind the drips on the tapers. They make the table look lived in.",
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "The whole setup is in my Thanksgiving video, from the bare table to the last candle.",
                },
              ],
            },
            {
              type: "youtube",
              attrs: { videoId: "DFgMJ9gj94c" },
            },
          ],
        },
      },
      es: {
        title: "Una mesa de otoño con hortensias y peras",
        slug: "mesa-de-otono-con-hortensias-y-peras",
        excerpt: "Una mesa que parezca recogida del jardín, no preparada para la foto.",
        seoTitle: "Cómo poner una mesa de otoño con hortensias y peras",
        seoDescription:
          "Ideas para una mesa de otoño o de Acción de Gracias: mantel de lino, guirnalda de eucalipto, hortensias, velas y una pera en cada plato.",
        coverAlt:
          "Mesa de otoño con velas largas en candelabros de latón, una calabaza de cerámica, eucalipto y hortensias rosa empolvado, y una pera verde en un plato blanco sobre un mantel individual trenzado.",
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Cada noviembre pongo la mesa de Acción de Gracias unos días antes, sobre todo para disfrutarla más tiempo. Este año quería que pareciera recogida del jardín y del frutero, no comprada para la ocasión: hortensias, eucalipto, velas y una pera en cada plato. Esa era toda la idea.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Empieza por una base tranquila" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Siempre empiezo con un mantel de lino color avena. Lo perdona todo, también la cera que acabará cayendo encima. Sobre él van unos manteles individuales redondos de jacinto de agua, platos blancos de dos tamaños y cubiertos dorados. Esa base se queda igual casi todo el año; lo único que cambia es el centro de la mesa.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Cómo monto el centro de mesa" }],
            },
            {
              type: "orderedList",
              attrs: { start: 1 },
              content: [
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Primero, extiende guirnaldas de eucalipto por el centro de la mesa y deja que serpenteen un poco en lugar de ir en línea recta.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Mete las cabezas de hortensia entre el verde en grupitos, mezclando rosa empolvado, teja y alguna verde suelta.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Coloca una calabaza de cerámica cerca del centro. Con una basta: le da peso al conjunto sin convertirlo en un escaparate de la cosecha.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Añade la luz: dos velas largas en candelabros finos de latón y, a lo largo del camino de mesa, velas gruesas dentro de fanales de cristal.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "Termina cada cubierto con una pera sobre el plato y una servilleta de lino verde salvia debajo.",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              type: "image",
              attrs: {
                src: "/images/sample/autumn-table-detail-2.jpg",
                alt: "El centro de mesa visto desde arriba: una calabaza de cerámica entre eucalipto y hortensias, con velas largas y velas gruesas encendidas.",
                caption:
                  "Desde arriba se ve lo suelta que está la guirnalda. Nada va en línea recta.",
                width: 2000,
                height: 1104,
                size: "wide",
              },
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Las peras son mi parte favorita. No cuestan casi nada, sobre los platos blancos parecen un bodegón y, al final de la noche, cada invitado se lleva una a casa.",
                },
              ],
            },
            { type: "horizontalRule" },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Algunas cosas que he aprendido" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Mantén el centro lo bastante bajo como para veros las caras por encima; solo las velas largas deberían quedar por encima de la vista. En la mesa, usa velas sin perfume para que no compitan con la comida, y enciéndelas diez minutos antes de que se siente nadie. A mí no me molestan las gotas de cera en las velas: hacen que la mesa parezca vivida.",
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Todo el montaje está en mi vídeo de Acción de Gracias, desde la mesa vacía hasta la última vela.",
                },
              ],
            },
            {
              type: "youtube",
              attrs: { videoId: "DFgMJ9gj94c" },
            },
          ],
        },
      },
    },
  },
  {
    id: "4b917822-c768-4c00-b487-31c5ef1e1a00",
    type: "article",
    status: "published",
    coverImage: { src: "/images/sample/autumn-living-room.jpg", width: 2000, height: 1117 },
    season: "autumn",
    roomKeys: ["living-room"],
    categoryKey: "seasonal-styling",
    tagKeys: ["candles", "lighting", "brass", "linen", "hydrangeas", "pumpkins"],
    publishedAt: "2026-11-28T09:00:00Z",
    translations: {
      en: {
        title: "A candlelit corner for slow evenings",
        slug: "candlelit-corner-for-slow-evenings",
        excerpt: "A brass lamp, a stack of books and one good candle.",
        coverAlt:
          "Living room at golden hour with cream sofas, burgundy velvet cushions and a round oak coffee table with dried hydrangeas, taper candles and a ceramic pumpkin.",
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Every autumn I start with one corner. Not the whole room, not a new sofa: ",
                },
                { type: "text", text: "just", marks: [{ type: "italic" }] },
                {
                  type: "text",
                  text: " the spot where the light lands at five o'clock. This year it is the side table next to the sofa, with the glass lamp, a little gold frame and a few flowers from the market.",
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "When that corner feels right, the rest of the room follows. Here is how I put it together, piece by piece, so you can try it in your own home.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Start with warm light" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "A lamp with a linen shade does more than any overhead light. I keep the bulb warm and low, and light a candle on the coffee table as soon as the sun goes down. The room shifts from bright to golden in minutes.",
                },
              ],
            },
            {
              type: "image",
              attrs: {
                src: "/images/sample/coffee-table-candles.jpg",
                alt: "A glass table lamp with a linen shade on an oak side table, behind a coffee table with lit candles, dried hydrangeas and a ceramic pumpkin.",
                caption: "The glass lamp with a linen shade, my favourite piece this season.",
                width: 2000,
                height: 1131,
              },
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Next to the lamp there is a small wavy gold frame and a bud vase with two or three stems from the market, usually carnations in a soft orange. They cost almost nothing and I replace them every week. It is the only thing in the corner that is ever fresh, and somehow that is enough.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Layer texture, not things" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Two burgundy velvet cushions, two striped linen ones, a woven basket by the arm of the sofa. Autumn comes from texture and colour, not from filling every surface. If something doesn't add warmth, it goes back in the cupboard.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Keep the coffee table simple" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "On the round oak coffee table I keep things low and few: two big books side by side, a three-wick candle on one and a pale ceramic pumpkin on the other. Behind them stand a stoneware vase of dried hydrangeas and two thin taper candles in brass holders. That's all. In the evening I add whatever I'm reading.",
                },
              ],
            },
            {
              type: "blockquote",
              content: [
                {
                  type: "paragraph",
                  content: [
                    {
                      type: "text",
                      text: "A home doesn't need to change every season. It only needs a few small things that tell you the season has changed.",
                    },
                  ],
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Watch the full corner come together" }],
            },
            {
              type: "youtube",
              attrs: { videoId: "tBnpcFHDqdI" },
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "The video shows every step, from clearing the table to the final candle. Take what works for your home and leave the rest.",
                },
              ],
            },
          ],
        },
      },
      es: {
        title: "Un rincón a la luz de las velas para tardes sin prisa",
        slug: "rincon-a-la-luz-de-las-velas",
        excerpt: "Una lámpara de latón, unos cuantos libros y una buena vela.",
        seoTitle: "Un rincón de otoño a la luz de las velas",
        seoDescription:
          "Cómo preparo un rincón de otoño en el salón: luz cálida, velas, cojines de terciopelo burdeos y hortensias secas, paso a paso y con vídeo.",
        coverAlt:
          "Salón a la hora dorada con sofás color crema, cojines de terciopelo burdeos y una mesa de centro redonda de roble con hortensias secas, velas largas y una calabaza de cerámica.",
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Cada otoño empiezo por un rincón. No por todo el salón ni por un sofá nuevo: ",
                },
                { type: "text", text: "solo", marks: [{ type: "italic" }] },
                {
                  type: "text",
                  text: " por el sitio donde cae la luz a las cinco de la tarde. Este año es la mesita auxiliar junto al sofá, con la lámpara de cristal, un marquito dorado y unas pocas flores del mercado.",
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Cuando ese rincón me convence, el resto del salón viene solo. Te cuento cómo lo monto, pieza a pieza, para que puedas probarlo en tu casa.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Empieza por una luz cálida" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Una lámpara con pantalla de lino hace más que cualquier luz de techo. Uso una bombilla cálida y de poca intensidad, y enciendo una vela en la mesa de centro en cuanto se pone el sol. En pocos minutos, el salón pasa de luminoso a dorado.",
                },
              ],
            },
            {
              type: "image",
              attrs: {
                src: "/images/sample/coffee-table-candles.jpg",
                alt: "Una lámpara de mesa de cristal con pantalla de lino sobre una mesita auxiliar de roble, detrás de una mesa de centro con velas encendidas, hortensias secas y una calabaza de cerámica.",
                caption:
                  "La lámpara de cristal con pantalla de lino, mi pieza favorita de esta temporada.",
                width: 2000,
                height: 1131,
              },
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Junto a la lámpara hay un marquito dorado ondulado y un florero pequeño con dos o tres tallos del mercado, casi siempre claveles de un naranja suave. No cuestan casi nada y los cambio cada semana. Es lo único fresco del rincón y, no sé muy bien por qué, con eso basta.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Suma texturas, no cosas" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Dos cojines de terciopelo burdeos, dos de lino a rayas y una cesta trenzada junto al brazo del sofá. El otoño llega con las texturas y el color, no llenando cada superficie. Si algo no aporta calidez, vuelve al armario.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Una mesa de centro sencilla" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "En la mesa de centro redonda de roble tengo pocas cosas y todas bajas: dos libros grandes, uno al lado del otro, con una vela de tres mechas sobre uno y una calabaza de cerámica clarita sobre el otro. Detrás, un jarrón de gres con hortensias secas y dos velas largas y finas en candelabros de latón. Nada más. Por la tarde añado lo que esté leyendo.",
                },
              ],
            },
            {
              type: "blockquote",
              content: [
                {
                  type: "paragraph",
                  content: [
                    {
                      type: "text",
                      text: "Una casa no necesita cambiar cada temporada. Le basta con unos pocos detalles que te digan que la estación ha cambiado.",
                    },
                  ],
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Mira cómo se monta el rincón entero" }],
            },
            {
              type: "youtube",
              attrs: { videoId: "tBnpcFHDqdI" },
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "En el vídeo está cada paso, desde despejar la mesa hasta la última vela. Quédate con lo que funcione en tu casa y deja el resto.",
                },
              ],
            },
          ],
        },
      },
    },
  },
  {
    id: "9b7fbd43-4988-4ff6-bfb3-e3f76835bc76",
    type: "article",
    status: "published",
    coverImage: { src: "/images/sample/autumn-table-setting.jpg", width: 2000, height: 1140 },
    season: null,
    roomKeys: ["kitchen"],
    categoryKey: "organization",
    tagKeys: ["jars", "wood"],
    publishedAt: "2026-12-05T09:00:00Z",
    translations: {
      en: {
        title: "A calm pantry with labelled jars",
        slug: "calm-pantry-with-labelled-jars",
        excerpt: "Simple organization that looks good on open shelves.",
        coverAlt:
          "Oak table with labelled glass bottles of vinegar, olive oil and syrup, a white jug of wooden spoons and a whisk, a pie under a glass dome and a stoneware crock.",
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "I don't have a walk-in pantry. What I have is two cupboards, one open shelf above the worktop and a habit of buying the same things in slightly different packets. For years that meant half-empty bags of rice, three open boxes of the same tea and no idea what was actually there.",
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Moving everything into clear jars and bottles fixed that. It looks lovely, but that isn't the point: I can finally see what I have.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "What goes into a jar" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Not everything deserves one. I decant what I use every week and buy in bulk, and leave the rest in its packaging at the back of the cupboard.",
                },
              ],
            },
            {
              type: "bulletList",
              content: [
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        { type: "text", text: "Oils and vinegars", marks: [{ type: "bold" }] },
                        {
                          type: "text",
                          text: " go into tall glass bottles with brass pourers: apple cider vinegar, extra virgin olive oil and a simple syrup for coffee.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        { type: "text", text: "Grains and seeds", marks: [{ type: "bold" }] },
                        {
                          type: "text",
                          text: " live in squat jars with wooden lids: oats, lentils, chia, the things I reach for at breakfast.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        { type: "text", text: "Spices", marks: [{ type: "bold" }] },
                        {
                          type: "text",
                          text: " sit in small matching jars on the open shelf, in alphabetical order. It sounds strict, but it saves me every time I cook.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        { type: "text", text: "Coffee and tea", marks: [{ type: "bold" }] },
                        {
                          type: "text",
                          text: " stay in their boxes, lined up in a row. Their packaging is often pretty enough on its own.",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Labels that stay readable" }],
            },
            {
              type: "heading",
              attrs: { level: 3 },
              content: [{ type: "text", text: "Keep them plain" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "My labels are white with black lettering: the category in small capitals at the top, the name below. No illustrations, no curly fonts. From across the room they read as one calm block, and up close I always know what I'm holding.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 3 },
              content: [{ type: "text", text: "Date the back" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "On the back of each jar I stick a small piece of masking tape with the date I opened the packet. It is the least pretty part of the system and the most useful one.",
                },
              ],
            },
            { type: "horizontalRule" },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "Keeping it calm" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Once a month, usually on a Sunday morning, I take everything off the shelf, wipe it down and put back only what is still good. A white jug holds the wooden spoons and the whisk, a stoneware crock takes whatever never fits anywhere else, and a glass dome keeps what I baked that week.",
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "The jars themselves never change with the seasons. In autumn a bottle of pumpkin spice syrup appears next to the simple syrup, and in spring it disappears again. That's all the seasonal styling this shelf needs.",
                },
              ],
            },
          ],
        },
      },
    },
  },
  {
    id: "5dc848e0-c386-44dc-8b12-20a9023a75aa",
    type: "article",
    status: "published",
    coverImage: { src: "/images/sample/side-table-lamp.jpg", width: 964, height: 1672 },
    season: null,
    roomKeys: ["entryway"],
    categoryKey: "timeless-finds",
    tagKeys: ["lighting", "brass", "linen", "wood"],
    publishedAt: "2026-12-10T09:00:00Z",
    translations: {
      en: {
        title: "Timeless finds for a welcoming entryway",
        slug: "timeless-finds-for-a-welcoming-entryway",
        excerpt: "A few characterful pieces that never go out of season.",
        coverAlt:
          "Oak console with a glass table lamp and linen shade, a small plaster bust on a white frame and woven baskets on the lower shelf, seen through olive branches.",
        content: {
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Our flat has no real hallway. You open the front door and the living room begins, so the long oak console along the wall does the work of an entryway. It's the first thing anyone sees when they come in, and the last thing I see when I leave.",
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "It's also the one place I don't decorate for the seasons. This is where the pieces I've had for years live, the ones I would happily buy again tomorrow.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "The pieces I keep coming back to" }],
            },
            {
              type: "heading",
              attrs: { level: 3 },
              content: [{ type: "text", text: "A glass lamp with a linen shade" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "The tall glass lamp with a brass base is the most useful thing I own. It's always on in the evenings, so coming home means walking into a pool of warm light instead of reaching for the switch. The clear base keeps it from looking heavy on such a long, low piece.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 3 },
              content: [{ type: "text", text: "A small plaster bust" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "I found the bust years ago and it has moved house with me ever since. It stands on a white picture frame laid flat, like a little plinth, and brings a touch of the classical to a very simple room. It also makes people smile, which is exactly what you want by the front door.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 3 },
              content: [{ type: "text", text: "Woven baskets on the lower shelf" }],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Two water hyacinth baskets hide what every entryway collects: chargers, sunglasses, the post I haven't opened yet. Closed storage below keeps the top of the console calm, and the olive tree in front softens the whole corner.",
                },
              ],
            },
            {
              type: "heading",
              attrs: { level: 2 },
              content: [{ type: "text", text: "How I choose a timeless piece" }],
            },
            {
              type: "bulletList",
              content: [
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "It's made of a natural material: wood, glass, stone, linen or plaster.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "I would still want it if the colours of the room changed.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        { type: "text", text: "It looks like it " },
                        { type: "text", text: "could", marks: [{ type: "italic" }] },
                        {
                          type: "text",
                          text: " have been in the family for years, even if I bought it last spring.",
                        },
                      ],
                    },
                  ],
                },
                {
                  type: "listItem",
                  content: [
                    {
                      type: "paragraph",
                      content: [
                        {
                          type: "text",
                          text: "It does a job. A lamp lights the way in, a basket hides the clutter, a tray catches the keys.",
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Then I leave space around it. A few good pieces with room to breathe always feel more welcoming than a full surface.",
                },
              ],
            },
          ],
        },
      },
    },
  },
];
