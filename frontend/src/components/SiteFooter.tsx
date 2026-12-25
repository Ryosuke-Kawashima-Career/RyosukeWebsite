// Site-wide footer, rendered once in app/layout.tsx.

import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    // mt-auto pushes the footer to the bottom on short pages (<body> is a flex column).
    <footer className="mt-auto border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          © <CopyrightYear /> {profile.name}
        </p>
        <div className="flex items-center gap-6">
          {profile.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

// "use cache" stores the year in the static page instead of computing it on every visit.
async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
