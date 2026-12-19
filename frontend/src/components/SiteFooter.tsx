// Site-wide footer, rendered once in app/layout.tsx.

import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    // TODO 8: Style it like the header but with border-t and mt-auto (pushes it to the
    // bottom on short pages, because <body> is a flex column — see layout.tsx).
    <footer>
      {/* TODO 9: "© <year> Ryosuke Kawashima" on the left, profile.links on the right.
          External links: target="_blank" rel="noopener noreferrer" (same as LinkedInEmbed). */}
      <p>
        © <CopyrightYear /> {profile.name}
      </p>
    </footer>
  );
}

/**
 * TODO 10 (Next.js 16 concept): show the current year.
 * With `cacheComponents: true`, Next.js refuses a bare `new Date()` in a Server Component,
 * because it must know: compute once at build time, or fresh on every request?
 * The year changes once a year, so cache it into the static page:
 *
 *   async function CopyrightYear() {
 *     "use cache";
 *     return <>{new Date().getFullYear()}</>;
 *   }
 *
 * Try first: put `new Date().getFullYear()` here WITHOUT "use cache", run `npm run build`,
 * read the error, then add the directive. Reading framework errors is a core skill.
 * Docs: node_modules/next/dist/docs/01-app/03-api-reference/04-functions/io.md
 */
function CopyrightYear() {
  return <>2026</>; // ← replace
}
