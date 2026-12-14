export type ExploreView = "projects" | "devices" | "moments";

export const projects = [
  {
    name: "也在场",
    url: "https://apps.apple.com/cn/app/id6777450978",
    icon: "/assets/yezai/icon.jpg",
    screens: [
      "Concert journal",
      "Upcoming shows",
      "Listening statistics",
      "Concert photos",
      "Personal archive",
    ],
  },
];

// Sample photography for the local preview. Keep captions independent of dates and places.
export const moments = [
  { image: "tide", title: "High tide", alt: "A rolling wave in the early light" },
  { image: "streets", title: "Side streets", alt: "A lantern-lit street leading to a pagoda" },
  { image: "encore", title: "Encore", alt: "A concert crowd silhouetted against amber stage lights" },
  { image: "coffee", title: "Coffee break", alt: "Three cups of coffee meeting above a wooden table" },
  { image: "neon", title: "After dark", alt: "An empty street washed in violet and blue neon" },
];
