import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section, SectionHeading, Eyebrow, CtaLink } from "@/components/marketing/ui";
import { RedirectIfAuthenticated } from "@/components/marketing/redirect-if-authenticated";
import { AuroraBackground } from "@/components/aurora-background";
import { VaultHero } from "@/components/marketing/hero/vault-hero";
import { AnimatedTerminal } from "@/components/marketing/animated-terminal";
import { SoftwareApplicationJsonLd } from "@/components/marketing/json-ld";
import { features, howItWorks, faqs } from "@/lib/marketing-content";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: siteConfig.tagline,
  description: siteConfig.metaDescription,
  path: "/",
});

const homeTerminalSteps = [
  {
    command: "nvault init",
    output: [
      "",
      "Git repository:   github.com/bharath/portfolio-analytics",
      "Matching project: portfolio-analytics",
      "",
      "Restore 3 files into this directory?",
      "  .env  .env.local  .env.production",
    ],
  },
  {
    command: "nvault pull",
    output: ["✓ Vault unlocked", "✓ 3 files decrypted locally", "✓ Environment restored"],
  },
] as const;

export default function HomePage() {
  return (
    <>
      <RedirectIfAuthenticated />
      <SoftwareApplicationJsonLd />

      <VaultHero />

      {/* How it works — cream continuation of the print, not a hard cut */}
      <Section className="relative -mt-px border-t border-line bg-canvas">
        <Container>
          <SectionHeading
            eyebrow="How it works"
            title="Three steps to an environment that follows you"
            description="Set up once. Every machine after that is a clone-and-pull."
          />
          <ol className="mt-14 grid gap-8 md:grid-cols-3">
            {howItWorks.map((step, i) => (
              <li key={step.title} className="relative">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent-500 text-sm font-semibold text-cream">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm text-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Features */}
      <Section>
        <Container>
          <SectionHeading
            eyebrow="Features"
            title="A developer-native secure vault — not cloud storage for secrets"
            description="Everything is built around the way environment configuration actually changes: often, and in ways that can break your setup."
          />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title}>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-50 text-accent-600 dark:bg-accent-500/10 dark:text-accent-400">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={feature.icon} />
                  </svg>
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted">{feature.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/features" className="focus-ring rounded text-sm font-semibold text-accent-600 hover:underline dark:text-accent-400">
              See all features →
            </Link>
          </div>
        </Container>
      </Section>

      {/* Security band */}
      <Section className="border-t border-sea-deep bg-sea-deep text-cream">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <Eyebrow tone="on-dark">Security model</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Designed so a breach of our servers reveals nothing
              </h2>
              <p className="mt-4 text-lg text-cream/80">
                A key derived from your vault passphrase (PBKDF2, 600,000 iterations) wraps a per-account master key,
                which wraps a per-project key, which encrypts each file. Every layer is AES-256-GCM with bound
                additional authenticated data.
              </p>
              <div className="mt-8">
                <CtaLink
                  href="/security"
                  variant="secondary"
                  className="border-white/25 bg-white/10 text-cream hover:bg-white/20 dark:border-white/25 dark:bg-white/10 dark:text-cream dark:hover:bg-white/20"
                >
                  Read the full threat model
                </CtaLink>
              </div>
            </div>
            <ul className="space-y-4 text-sm">
              {[
                "Plaintext and passphrases never leave your browser",
                "Server-side envelope encryption over every stored blob",
                "Non-guessable UUIDs and per-request authorization checks",
                "Short-lived access tokens with device/session revocation",
                "Audit logging that never records secret contents",
              ].map((item) => (
                <li key={item} className="flex gap-3">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0 text-accent-300" aria-hidden>
                    <path d="m20 6-11 11-5-5" />
                  </svg>
                  <span className="text-cream/85">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      {/* CLI teaser */}
      <Section>
        <Container>
          <SectionHeading
            eyebrow="CLI"
            title="First-class terminal workflow"
            description="Built for WSL, SSH sessions, remote servers and headless CI — where a browser is inconvenient or unavailable."
          />
          <div className="mx-auto mt-12 max-w-2xl">
            <AnimatedTerminal title="portfolio-analytics — bash" steps={homeTerminalSteps} />
          </div>
          <div className="mt-8 text-center">
            <Link href="/cli" className="focus-ring rounded text-sm font-semibold text-accent-600 hover:underline dark:text-accent-400">
              Explore the CLI →
            </Link>
          </div>
        </Container>
      </Section>

      {/* FAQ teaser */}
      <Section className="border-t border-line bg-surface-2">
        <Container>
          <SectionHeading eyebrow="FAQ" title="Common questions" />
          <dl className="mx-auto mt-12 max-w-3xl space-y-6">
            {faqs.slice(0, 4).map((faq) => (
              <div key={faq.question}>
                <dt className="text-base font-semibold text-ink">{faq.question}</dt>
                <dd className="mt-2 text-sm text-muted">{faq.answer}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 text-center">
            <Link href="/faq" className="focus-ring rounded text-sm font-semibold text-accent-600 hover:underline dark:text-accent-400">
              All questions →
            </Link>
          </div>
        </Container>
      </Section>

      {/* Final CTA */}
      <Section>
        <Container>
          <div className="relative isolate overflow-hidden rounded-2xl border border-line bg-surface px-6 py-14 text-center">
            <AuroraBackground grid={false} />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">
              Stop copying <code className="rounded bg-surface-2 px-1.5 py-0.5 text-[0.85em]">.env</code> files between machines
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Create a vault, push your first project, and restore it anywhere in minutes.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <CtaLink href="/register">Create your vault</CtaLink>
              <CtaLink href="/login" variant="secondary">
                Log in
              </CtaLink>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
