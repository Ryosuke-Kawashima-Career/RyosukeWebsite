export const recommendationTypes = ["book", "video", "site"] as const;
export type RecommendationType = (typeof recommendationTypes)[number];
// Register real data
export type Recommendation = {
    type: RecommendationType;
    title: string;
    url: string;
    creator?: string;
    /* Why we recommend this */
    note?: string;
    tags?: string[];
};

export const recommendations: Recommendation[] = [
  {
    type: "site",
    title: "LinkedIn",
    url: "https://www.linkedin.com/in/ryosuke-kawashima-58878b360/",
    creator: "Ryosuke Kawashima",
    note: "My LinkedIn profile.",
    tags: ["journey", "India"],
  },
  {
    type: "site",
    title: "GitHub",
    url: "https://github.com/Ryosuke-Kawashima-Career",
    creator: "Ryosuke Kawashima",
    note: "My code and projects.",
    tags: ["programming", "AIML"],
  },
  // Add at least one "book" and one "video" so Task 2 & Task 3 filters work!
  {
    type: "book",
    title: "Designing Data-Intensive Applications",
    url: "https://dataintensive.net/",
    creator: "Martin Kleppmann",
    note: "Clear mental models for how reliable systems store and move data.",
    tags: ["systems", "engineering"],
  },
  {
    type: "video",
    title: "Is Rust the perfect language for LLMs?",
    url: "https://www.youtube.com/watch?v=lx9Q66VNCWA",
    creator: "Let's Get Rusty",
    note: "AI coding and Type-strict language",
    tags: ["ai"],
  },
];
