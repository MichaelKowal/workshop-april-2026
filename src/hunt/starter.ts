import type { Hunt } from "./model";

export const STARTER_HUNT: Hunt = {
  id: "starter-victoria",
  name: "Victoria Warmup",
  currentIndex: 0,
  clues: [
    {
      id: "c1",
      text: "Where metal sea birds touch glass water.",
      location: { lat: 48.4233, lon: -123.3882 },
      radiusMeters: 80,
      minZoom: 17,
      solved: false,
    },
    {
      id: "c2",
      text: "Homes that float like jellybeans, beside the sellers of fish.",
      location: { lat: 48.4215, lon: -123.3836 },
      radiusMeters: 60,
      minZoom: 18,
      solved: false,
    },
    {
      id: "c3",
      text: "Painted giants keep silent watch by the queen's parliament.",
      location: { lat: 48.4199, lon: -123.3672 },
      radiusMeters: 40,
      minZoom: 18,
      solved: false,
    },
  ],
};
