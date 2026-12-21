import Image from "next/image";
import type { ReactNode } from "react";
import { Divider } from "@/components/ui/divider";
import { eyebrowStyles } from "@/components/ui/eyebrow";
import { Link } from "@/i18n/navigation";
import { isInternalPath, isSafeHref } from "@/lib/content/links";
import type {
  BlockNode,
  BlockquoteNode,
  BulletListNode,
  ContentImage,
  HeadingNode,
  ImageNode,
  ListItemNode,
  OrderedListNode,
  ParagraphNode,
  RichTextDoc,
  TextMark,
  TextNode,
} from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { YoutubeEmbed } from "./youtube-embed";

// Renders a Tiptap document as the article's reading column. Each node type
// has its own component. List items render their children with Block again,
// so lists can nest at any depth.

// Nodes have no id. The document never changes after it is rendered, so the
// index is a stable key.
//
// An image node holds only the id of a library image: `images` has the
// image itself, as getPostBySlug (src/lib/posts.ts) loads them all, in one
// query, before rendering.

type Images = Map<number, ContentImage>;

// Drop cap on the first letter of the first paragraph, in pure CSS. The `>`
// keeps it to paragraphs directly in the column, not those in lists or quotes.
const dropCap = [
  "[&>p:first-of-type]:first-letter:float-left",
  "[&>p:first-of-type]:first-letter:mr-3",
  "[&>p:first-of-type]:first-letter:font-script",
  "[&>p:first-of-type]:first-letter:text-accent",
  "[&>p:first-of-type]:first-letter:text-[4rem]",
  "[&>p:first-of-type]:first-letter:leading-[0.9]",
  "md:[&>p:first-of-type]:first-letter:text-[6rem]",
].join(" ");

export function RichText({ doc, images }: { doc: RichTextDoc; images: Images }) {
  return (
    <div
      className={cn(
        "mx-auto max-w-160 text-[1.0625rem] leading-[1.75] md:text-[1.1875rem]",
        dropCap,
      )}
    >
      {doc.content.map((node, index) => (
        <Block key={index} node={node} images={images} />
      ))}
    </div>
  );
}

function Block({ node, images }: { node: BlockNode; images: Images }) {
  switch (node.type) {
    case "paragraph":
      return <Paragraph node={node} />;
    case "heading":
      return <Heading node={node} />;
    case "bulletList":
      return <BulletList node={node} images={images} />;
    case "orderedList":
      return <OrderedList node={node} images={images} />;
    case "image":
      return <ImageFigure node={node} image={images.get(node.attrs.mediaId)} />;
    case "blockquote":
      return <PullQuote node={node} />;
    case "horizontalRule":
      return <Divider short className="mx-auto my-12" />;
    case "youtube":
      return (
        <div className="my-10 md:my-12">
          <YoutubeEmbed videoId={node.attrs.videoId} />
        </div>
      );
    default:
      return assertNever(node);
  }
}

// Tiptap omits `content` on empty paragraphs and headings. They are skipped
// so they do not leave a gap.

function Paragraph({ node }: { node: ParagraphNode }) {
  if (!node.content) {
    return null;
  }

  return (
    <p className="mt-6 first:mt-0">
      <InlineContent nodes={node.content} />
    </p>
  );
}

function Heading({ node }: { node: HeadingNode }) {
  if (!node.content) {
    return null;
  }

  const content = <InlineContent nodes={node.content} />;

  if (node.attrs.level === 2) {
    return <h2 className="mt-12 text-[1.75rem] leading-[1.15] md:text-4xl">{content}</h2>;
  }

  return <h3 className="mt-10 text-2xl leading-[1.15] md:text-[1.75rem]">{content}</h3>;
}

const listStyles = "mt-6 space-y-3 pl-6 marker:text-oak";

function BulletList({ node, images }: { node: BulletListNode; images: Images }) {
  return (
    <ul className={cn(listStyles, "list-disc")}>
      {node.content.map((item, index) => (
        <ListItem key={index} node={item} images={images} />
      ))}
    </ul>
  );
}

function OrderedList({ node, images }: { node: OrderedListNode; images: Images }) {
  return (
    <ol start={node.attrs?.start} className={cn(listStyles, "list-decimal")}>
      {node.content.map((item, index) => (
        <ListItem key={index} node={item} images={images} />
      ))}
    </ol>
  );
}

function ListItem({ node, images }: { node: ListItemNode; images: Images }) {
  return (
    <li className="pl-1">
      {node.content.map((child, index) => (
        <Block key={index} node={child} images={images} />
      ))}
    </li>
  );
}

// How wide each size of image is, for next/image. A wide image is as wide
// as the cover (src/components/article/article-header.tsx).
const IMAGE_SIZES_ATTR = {
  normal: "(min-width: 768px) 640px, 100vw",
  wide: "(min-width: 1200px) 1120px, (min-width: 768px) calc(100vw - 80px), 100vw",
} as const;

// On mobile the image bleeds to the screen edges. From md, a normal image
// fills the text column, and a wide one grows to the cover's width, centered
// on the column: 70rem is the page container (75rem) without its padding.
// It keeps its own aspect ratio, so photos are never cropped.
//
// An image the library no longer has is left out.
function ImageFigure({ node, image }: { node: ImageNode; image: ContentImage | undefined }) {
  if (!image) {
    return null;
  }
  const { caption, size } = node.attrs;

  return (
    <figure
      className={cn(
        "-mx-5 my-10 md:mx-0 md:my-12",
        size === "wide" &&
          "md:relative md:left-1/2 md:my-16 md:w-[min(70rem,calc(100vw-5rem))] md:-translate-x-1/2",
      )}
    >
      <Image
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.alt}
        sizes={IMAGE_SIZES_ATTR[size]}
        className="h-auto w-full bg-linen"
      />
      {caption && (
        <figcaption className="mt-3 px-5 text-center font-display text-base text-stone italic md:px-0">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

// The quotation marks come from CSS (open-quote / close-quote), not from the
// data: globals.css sets “…” for English and «…» for Spanish.
//
// The attribution goes under the quote, in a figcaption: HTML keeps it
// outside the blockquote, which holds only the quoted words. The dash before
// it is CSS too. Empty paragraphs are skipped, so the marks never open on an
// empty line.
function PullQuote({ node }: { node: BlockquoteNode }) {
  const paragraphs = node.content.filter((paragraph) => paragraph.content);
  if (paragraphs.length === 0) {
    return null;
  }
  const attribution = node.attrs?.attribution;

  return (
    <figure className="my-12 border-y border-brass px-4 py-8 text-center">
      <blockquote className="font-display text-2xl leading-[1.4] italic md:text-[2rem]">
        {paragraphs.map((paragraph, index) => (
          <p
            key={index}
            className="first:before:content-[open-quote] last:after:content-[close-quote]"
          >
            <InlineContent nodes={paragraph.content ?? []} />
          </p>
        ))}
      </blockquote>
      {attribution && (
        <figcaption className={eyebrowStyles("muted", "mt-5 before:content-['—_']")}>
          {attribution}
        </figcaption>
      )}
    </figure>
  );
}

function InlineContent({ nodes }: { nodes: TextNode[] }) {
  return nodes.map((node, index) => <Text key={index} node={node} />);
}

// Wraps the text in one element per mark: bold + link gives <a><strong>text</strong></a>.
function Text({ node }: { node: TextNode }) {
  let content: ReactNode = node.text;

  for (const mark of node.marks ?? []) {
    content = <Mark mark={mark}>{content}</Mark>;
  }

  return content;
}

function Mark({ mark, children }: { mark: TextMark; children: ReactNode }) {
  switch (mark.type) {
    case "bold":
      return <strong>{children}</strong>;
    case "italic":
      return <em>{children}</em>;
    case "link":
      return <TextLink href={mark.attrs.href}>{children}</TextLink>;
    default:
      return assertNever(mark);
  }
}

const linkStyles =
  "underline decoration-brass underline-offset-4 transition-colors hover:text-accent";

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  // The Zod schema already turns unsafe addresses away when the studio
  // saves; a document written any other way still never gets a
  // javascript: link. Its text stays, without the link.
  if (!isSafeHref(href)) {
    return children;
  }

  // Paths on this site go through the localized Link, which adds /es when needed.
  if (isInternalPath(href)) {
    return (
      <Link href={href} className={linkStyles}>
        {children}
      </Link>
    );
  }

  // An email address opens the mail app, not a new tab.
  if (URL.parse(href)?.protocol === "mailto:") {
    return (
      <a href={href} className={linkStyles}>
        {children}
      </a>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkStyles}>
      {children}
    </a>
  );
}

// A missing case leaves a type that is not `never`, so TypeScript flags the
// call. At runtime it fails loudly, like findTerm in src/lib/posts.ts.
function assertNever(value: never): never {
  throw new Error(`Unhandled rich text value: ${JSON.stringify(value)}`);
}
