// Site-wide header, rendered once in app/layout.tsx so every page gets it.

import Link from "next/link";
import { profile } from "@/content/profile";

// Data-driven navigation: add a page = add one line here.
const navItems = [
  { href: "/", label: "Home" },
  { href: "/linkedin", label: "LinkedIn" },
];

export function SiteHeader() {
  return (
    // TODO 5: Style the bar. Suggested:
    //   <header className="border-b border-zinc-200 dark:border-zinc-800">
    //     <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4"> ... </div>
    //   </header>
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-5xl mx-auto flex ">
        {/* TODO 6: Your name on the left, linking home: <Link href="/" className="font-semibold">...</Link> */}
        <Link href="/" className="font-semibold text-zinc-900 dark:text-zinc-100"></Link>
        <span>{profile.name}</span>

        {/* TODO 7: Render navItems as <Link>s inside <nav> (gap-6, text-sm).
          Use <Link>, not <a>, for pages of your own site: Next.js then swaps only the page
          content in the browser (client-side navigation) and prefetches it in advance.
          Remember key={item.href}. */}

        <Link key={navItems.href}>
          {profile.name}
        </Link>
        <nav></nav>
      </div>
    </header >
  );
}

// STRETCH (optional): highlight the current page.
// The current URL is only known in the browser, so this needs a Client Component:
// move the <nav> to a new file NavLinks.tsx with "use client" at the top, then
//   const pathname = usePathname();            // from "next/navigation"
//   className={pathname === item.href ? "text-zinc-900 font-medium" : "text-zinc-500"}
// Keep SiteHeader itself a Server Component — only the small interactive part goes client-side.
