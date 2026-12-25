// Homepage — the route "/". It is rendered inside app/layout.tsx (header + footer).
// Structure: Hero → About → Latest posts.

import Link from "next/link";
import { LinkedInEmbed } from "@/components/LinkedInEmbed";
import { profile } from "@/content/profile";
import { latestPosts } from "@/lib/linkedin";

export default function Home() {
  const posts = latestPosts(3);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-20 px-4 py-16">
      {/* ── Hero ── */}
      <section className="hero-glow flex flex-col gap-4">
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          {profile.name}
        </h1>
        <p className="max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          {profile.tagline}
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          {profile.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-zinc-200 px-4 py-2 text-sm hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              {link.label} ↗
            </a>
          ))}
        </div>
      </section>

      {/* ── About ── */}
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">About</h2>
        <div className="flex max-w-2xl flex-col gap-4 leading-7 text-zinc-700 dark:text-zinc-300">
          {profile.bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      {/* ── Latest posts ── */}
      <section>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            Latest on LinkedIn
          </h2>
          <Link
            href="/linkedin"
            className="shrink-0 text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            See all →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {posts.map((post) => (
            <LinkedInEmbed key={post.urn} post={post} />
          ))}
        </div>
      </section>
    </main>
  );
}
