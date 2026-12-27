// Site-wide header, rendered once in app/layout.tsx so every page gets it.

import Link from "next/link";
import { profile } from "@/content/profile";

// Data-driven navigation: add a page = add one line here.
// Register H2 items on the top bar
const navItems = [
  { href: "/", label: "Home" },
  { href: "/linkedin", label: "LinkedIn" },
  { href: "/recommendations", label: "Recommendations" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="font-semibold text-zinc-900 dark:text-zinc-100">
          {profile.name}
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
