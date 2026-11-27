import Image from "next/image";
import { CtaLink } from "@/components/marketing/ui";

/**
 * Full-viewport hero with a static photograph behind the copy. The image is
 * priority-loaded for LCP; overlays keep text readable without motion.
 */
export function VaultHero() {
  return (
    <section
      className="relative isolate min-h-[100svh] overflow-hidden bg-[#F8D5A0]"
      aria-label="Introduction"
    >
      <div className="absolute inset-0">
        <Image
          src="/images/hero-backdrop.jpg"
          alt="Illustrated Santorini coastline at sunset, orange sky over a blue sea"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 48% 36% at 28% 18%, rgba(255, 106, 43, 0.28), transparent 70%), radial-gradient(ellipse 42% 38% at 18% 82%, rgba(37, 77, 196, 0.22), transparent 70%)",
          }}
        />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFF4E0]/55 via-[#FFF4E0]/15 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FFF4E0] from-0% via-[#FFF4E0]/0 via-28% to-transparent"
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-5xl items-center px-4 pb-24 pt-28 sm:px-6">
        <div className="max-w-xl text-[#071433]">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-accent-700">
            Zero-knowledge environment vault
          </p>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.02em] sm:text-[2.75rem] sm:leading-[1.06] lg:text-[3.65rem] lg:leading-[1.05]">
            Your development environment, available anywhere.
          </h1>
          <p className="mt-5 max-w-md text-[1.0625rem] font-semibold leading-[1.65]">
            nvault stores your{" "}
            <code className="rounded border border-[#071433]/15 bg-cream px-1.5 py-0.5 font-mono text-[0.92em] font-bold">
              .env
            </code>{" "}
            and project configuration files encrypted end-to-end. Encrypt in the browser, keep a full version history,
            and restore any project&apos;s environment on a new machine in one command.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CtaLink
              href="/register"
              className="bg-[#F25416] font-bold text-cream shadow-paper hover:bg-[#D84010]"
            >
              Get started free
            </CtaLink>
            <CtaLink
              href="/security"
              variant="secondary"
              className="border-2 border-[#071433]/25 bg-cream font-semibold text-[#071433] hover:bg-surface dark:border-[#071433]/25 dark:bg-cream dark:text-[#071433] dark:hover:bg-surface"
            >
              How the encryption works
            </CtaLink>
          </div>
          <p className="mt-4 text-sm font-semibold leading-relaxed">
            No credit card. The server never sees your plaintext or your passphrase.
          </p>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-accent-700">
            <li>AES-256-GCM</li>
            <li>Client-side keys</li>
            <li>Versioned history</li>
          </ul>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[#071433]">
        <span className="text-[10px] font-bold uppercase tracking-[0.32em]">Scroll</span>
        <span aria-hidden className="h-8 w-px bg-gradient-to-b from-accent-500 to-transparent" />
      </div>
    </section>
  );
}