import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type {
  BlockNode,
  BulletListNode,
  HeadingNode,
  ListItemNode,
  OrderedListNode,
  ParagraphNode,
  RichTextDoc,
  TextMark,
  TextNode,
} from "@/lib/content/types";
import { cn } from "@/lib/utils";

// Renders a Tiptap document as the article's reading column. Each node type
// has its own component. List items render their children with Block again,
// so lists can nest at any depth.

// Nodes have no id. The document never changes after it is rendered, so the
// index is a stable key.

export function RichText({ doc }: { doc: RichTextDoc }) {
  return (
    <div className="mx-auto max-w-[40rem] text-[1.0625rem] leading-[1.75] md:text-[1.1875rem]">
      {doc.content.map((node, index) => (
        <Block key={index} node={node} />
      ))}
    </div>
  );
}

function Block({ node }: { node: BlockNode }) {
  switch (node.type) {
    case "paragraph":
      return <Paragraph node={node} />;
    case "heading":
      return <Heading node={node} />;
    case "bulletList":
      return <BulletList node={node} />;
    case "orderedList":
      return <OrderedList node={node} />;
    // Not rendered yet: images, quotes, rules and videos come next.
    case "blockquote":
    case "horizontalRule":
    case "image":
    case "youtube":
      return null;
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

function BulletList({ node }: { node: BulletListNode }) {
  return (
    <ul className={cn(listStyles, "list-disc")}>
      {node.content.map((item, index) => (
        <ListItem key={index} node={item} />
      ))}
    </ul>
  );
}

function OrderedList({ node }: { node: OrderedListNode }) {
  return (
    <ol start={node.attrs?.start} className={cn(listStyles, "list-decimal")}>
      {node.content.map((item, index) => (
        <ListItem key={index} node={item} />
      ))}
    </ol>
  );
}

function ListItem({ node }: { node: ListItemNode }) {
  return (
    <li className="pl-1">
      {node.content.map((child, index) => (
        <Block key={index} node={child} />
      ))}
    </li>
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
  // Paths on this site go through the localized Link, which adds /es when needed.
  // "//host" is a protocol-relative URL to another site, so it counts as external.
  const isInternal = href.startsWith("/") && !href.startsWith("//");

  if (isInternal) {
    return (
      <Link href={href} className={linkStyles}>
        {children}
      </Link>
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
