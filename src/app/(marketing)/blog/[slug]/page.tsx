import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container, Section, CtaLink } from "@/components/marketing/ui";
import { PostBody } from "@/components/marketing/post-body";
import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/marketing/json-ld";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { formatPostDate, readingMinutes, toIsoTimestamp } from "@/lib/blog";
import { getPost, posts, relatedPosts } from "@/content/blog";

interface Params {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const base = pageMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    ogType: "article",
  });
  return {
    ...base,
    authors: [{ name: post.author }],
    keywords: post.tags,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: toIsoTimestamp(post.date),
      authors: [post.author],
      tags: post.tags,
    },
  };
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const related = relatedPosts(post.slug);

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
      />
      <ArticleJsonLd
        title={post.title}
        description={post.description}
        path={`/blog/${post.slug}`}
        datePublished={toIsoTimestamp(post.date)}
        author={post.author}
      />

      <Section className="pb-0">
        <Container>
          <article className="mx-auto max-w-3xl">
            <Link
              href="/blog"
              className="focus-ring rounded text-sm font-medium text-accent-600 hover:underline dark:text-accent-400"
            >
              ← All posts
            </Link>

            <header className="mt-6 border-b border-line pb-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                <time dateTime={toIsoTimestamp(post.date)}>{formatPostDate(post.date)}</time>
                <span aria-hidden>·</span>
                <span>{readingMinutes(post)} min read</span>
                <span aria-hidden>·</span>
                <span>{post.author}</span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                {post.title}
              </h1>
              <p className="mt-4 text-lg text-muted">{post.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </header>

            <div className="mt-8">
              <PostBody blocks={post.blocks} />
            </div>

            <div className="mt-14 rounded-xl border border-line bg-surface-2 p-6 text-center">
              <p className="text-base font-semibold text-ink">{siteConfig.tagline}</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Create a vault, push your first project, and restore it anywhere.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <CtaLink href="/register">Get started free</CtaLink>
                <CtaLink href="/security" variant="secondary">
                  How it stays secure
                </CtaLink>
              </div>
            </div>
          </article>
        </Container>
      </Section>

      {related.length > 0 && (
        <Section>
          <Container>
            <div className="mx-auto max-w-3xl">
              <h2 className="font-display text-lg font-semibold text-ink">Related reading</h2>
              <ul className="mt-4 space-y-4">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/blog/${r.slug}`}
                      className="focus-ring rounded font-medium text-accent-600 hover:underline dark:text-accent-400"
                    >
                      {r.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted">{r.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </Section>
      )}
    </>
  );
}
