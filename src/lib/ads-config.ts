export const PLACEMENTS = [
  { id: "home", label: "Homepage" },
  { id: "blog-list", label: "Article list & categories" },
  { id: "post-top", label: "Article - top" },
  { id: "post-bottom", label: "Article - bottom" },
] as const;
export type PlacementId = (typeof PLACEMENTS)[number]["id"];
export const PLACEMENT_IDS: string[] = PLACEMENTS.map((p) => p.id);
