import Link from "next/link";
import { cn } from "@/lib/cn";

/** Centred content column with the standard marketing gutter. */
export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-5xl px-4 sm:px-6", className)}>{children}</div>;
}

/** Vertical rhythm wrapper for a page section. */
export function Section({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn("py-16 sm:py-24", className)} {...props}>
      {children}
    </section>
  );
}

/** Small uppercase kicker above a heading. */
export function Eyebrow({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "on-dark";
}) {
  return (
    <p
      className={cn(
        "text-sm font-semibold uppercase tracking-wider",
        tone === "on-dark" ? "text-accent-300" : "text-accent-600 dark:text-accent-400",
      )}
    >
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "default",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  tone?: "default" | "on-dark";
}) {
  const onDark = tone === "on-dark";
  return (
    <div className={cn("max-w-2xl", align === "center" ? "mx-auto text-center" : "text-left")}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <h2
        className={cn(
          "mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl",
          onDark ? "text-cream" : "text-ink",
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn("mt-4 text-lg", onDark ? "text-cream/80" : "text-muted")}>
          {description}
        </p>
      )}
    </div>
  );
}

type CtaProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
};

/** Link styled as a button — used for marketing calls to action. */
export function CtaLink({ href, children, variant = "primary", className }: CtaProps) {
  const base =
    "focus-ring inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold transition-colors";
  const styles =
    variant === "primary"
      ? "bg-accent-500 text-cream hover:bg-accent-600"
      : "border border-line bg-surface text-ink hover:bg-surface-2";
  const external = href.startsWith("http");
  if (external) {
    return (
      <a href={href} className={cn(base, styles, className)} rel="noopener noreferrer" target="_blank">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cn(base, styles, className)}>
      {children}
    </Link>
  );
}

/** A dark, horizontally-scrollable block for shell commands or code. */
export function CommandBlock({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-sea-deep/40 bg-sea-deep">
      {label && (
        <div className="border-b border-white/10 px-4 py-2 text-xs font-medium text-cream/70">{label}</div>
      )}
      <pre className="overflow-x-auto px-4 py-3 text-[13px] leading-relaxed text-cream">
        <code>{children}</code>
      </pre>
    </div>
  );
}

/** Readable prose column for legal / long-form pages. */
export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "space-y-4 text-muted",
        "[&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink",
        "[&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-ink",
        "[&_a]:font-medium [&_a]:text-accent-600 hover:[&_a]:underline dark:[&_a]:text-accent-400",
        "[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2",
        "[&_code]:rounded [&_code]:bg-surface-2 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm",
        "[&_p+p]:mt-4",
        "[&_table]:my-6 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:text-sm",
        "[&_th]:border [&_th]:border-line [&_th]:bg-surface-2 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_th]:text-ink",
        "[&_td]:border [&_td]:border-line [&_td]:px-3 [&_td]:py-2 [&_td]:align-top",
      )}
    >
      {children}
    </div>
  );
}
