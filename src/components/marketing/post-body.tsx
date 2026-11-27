import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import type { Block } from "@/lib/blog";

/**
 * Renders the tiny inline syntax allowed in post text:
 *   `code`, **bold**, [label](/path)
 * The regex is anchored to those three forms only; anything else is plain text,
 * so post content can never inject markup.
 */
const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

export function renderInline(text: string): ReactNode {
  const parts = text.split(INLINE);
  return parts.map((part, i) => {
    if (!part) return null;
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-surface-2 px-1.5 py-0.5 text-[0.9em] text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      return (
        <Link key={i} href={href} className="font-medium text-accent-600 hover:underline dark:text-accent-400">
          {label}
        </Link>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function BlockView({ block }: { block: Block }) {
  switch (block.t) {
    case "h2":
      return <h2 className="mt-12 font-display text-2xl font-semibold tracking-tight text-ink">{block.c}</h2>;
    case "h3":
      return <h3 className="mt-8 text-lg font-semibold text-ink">{block.c}</h3>;
    case "p":
      return <p className="mt-5 leading-relaxed text-muted">{renderInline(block.c)}</p>;
    case "ul":
      return (
        <ul className="mt-5 list-disc space-y-2 pl-6 text-muted">
          {block.c.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="mt-5 list-decimal space-y-2 pl-6 text-muted">
          {block.c.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    case "code":
      return (
        <pre className="mt-6 overflow-x-auto rounded-lg border border-sea-deep/40 bg-sea-deep p-4 text-[13px] leading-relaxed text-cream">
          <code>{block.c}</code>
        </pre>
      );
    case "quote":
      return (
        <blockquote className="mt-6 border-l-2 border-accent-500 pl-4 font-display text-lg italic text-ink">
          {renderInline(block.c)}
        </blockquote>
      );
    case "note":
      return (
        <div className="mt-6 rounded-lg border border-accent-200 bg-accent-50 p-4 text-sm text-ink dark:border-accent-500/30 dark:bg-accent-500/10">
          {renderInline(block.c)}
        </div>
      );
  }
}

export function PostBody({ blocks }: { blocks: readonly Block[] }) {
  return (
    <div className="text-base">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}
