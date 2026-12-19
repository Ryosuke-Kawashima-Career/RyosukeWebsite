// Homepage — the route "/". It is rendered inside app/layout.tsx (header + footer).
// Structure: Hero → About → Latest posts. Each section is a <section> with a heading,
// which gives screen readers and search engines a clear outline of the page.

import Link from "next/link";
import { LinkedInEmbed } from "@/components/LinkedInEmbed";
import { profile } from "@/content/profile";
import { latestPosts } from "@/lib/linkedin";

export default function Home() {
  const posts = latestPosts(3);

  return (
    // TODO 11: Same container as /linkedin for a consistent width:
    //   className="mx-auto flex w-full max-w-5xl flex-col gap-20 px-4 py-16"
    <main>
      {/* ── Hero: the first screen. Who you are in 3 seconds. ── */}
      <section>
        {/* TODO 12: Big name (h1, text-4xl md:text-5xl font-semibold tracking-tight),
            tagline below (text-lg text-zinc-600), then a row of profile.links as pill buttons:
            className="rounded-full border px-4 py-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-900" */}
        <h1>{profile.name}</h1>
        <p>{profile.tagline}</p>
      </section>

      {/* ── About ── */}
      <section>
        {/* TODO 13: h2 "About", then one <p> per bio paragraph:
            profile.bio.map((paragraph) => <p key={paragraph}>...</p>)
            Limit line length for readability: max-w-2xl, leading-7. */}
        <h2>About</h2>
      </section>

      {/* ── Latest posts ── */}
      <section>
        {/* TODO 14: Header row: h2 "Latest on LinkedIn" left,
            <Link href="/linkedin">See all →</Link> right (flex items-baseline justify-between). */}
        <h2>Latest on LinkedIn</h2>
        <Link href="/linkedin">See all →</Link>

        {/* TODO 15: Grid of 3 — 1 column on phones, 3 from lg (1024px): "mt-6 grid gap-6 lg:grid-cols-3".
            Same component as /linkedin: reuse beats copy-paste. */}
        <div>
          {posts.map((post) => (
            <LinkedInEmbed key={post.urn} post={post} />
          ))}
        </div>
      </section>
    </main>
  );
}
