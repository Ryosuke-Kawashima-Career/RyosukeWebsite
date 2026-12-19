// Content as code (same pattern as linkedin.ts): everything about "you" lives here,
// so pages and components never hard-code your name, bio or links.

export type ProfileLink = { label: string; href: string };

export type Profile = {
  name: string;
  /** One line under your name, e.g. "Software engineer · AI & robotics". */
  tagline: string;
  /** Short paragraphs for the About section. */
  bio: string[];
  links: ProfileLink[];
};

export const profile: Profile = {
  name: "Ryosuke Kawashima",
  // TODO 1: Write your tagline (≤ 60 characters reads well on a phone).
  tagline: "AI Engineer | HPAIR Ex-Delegate (2025&2026) | Python, C++, Rust",
  // TODO 2: Write 2–3 short paragraphs: who you are, what you build, what you are looking for.
  bio: ["I am an AI Engineer with experience in financial analysis and LLM application research. I have participated in the Harvard Project for Asian and International Relations (HPAIR) in 2025 and 2026, and I was an exchange student at Nanyang Technological University (NTU). I am proficient in Python, C++, and Rust.", "I am looking for opportunities to work on challenging problems in the field of AI."],
  links: [
    // TODO 3: Replace with your LinkedIn profile URL (linkedin.com/in/...).
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ryosuke-kawashima-58878b360" },
    { label: "GitHub", href: "https://github.com/Ryosuke-Kawashima-Career" },
  ],
};
