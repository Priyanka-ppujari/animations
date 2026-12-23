export type ProductDetails = {
  weightG: number;
  dropMm: number;
  materials: string[];
  features: string[];
  fit: string;
  care: string;
};

export type SeedReview = {
  author: string;
  rating: number;
  title: string;
  body: string;
};

export type SeedProduct = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  priceCents: number;
  upperColor: string;
  accentColor: string;
  soleColor: string;
  sizes: number[];
  featured: boolean;
  details: ProductDetails;
  reviews: SeedReview[];
};

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: "aero-runner",
    name: "Aero Runner",
    tagline: "Lightweight daily trainer",
    description:
      "A breathable engineered knit wrapped around a responsive midsole. Built for long easy miles and fast tempo days alike.",
    priceCents: 14900,
    upperColor: "#ff5a1f",
    accentColor: "#fff4e6",
    soleColor: "#f5f5f4",
    sizes: [7, 8, 9, 10, 11, 12],
    featured: true,
    details: {
      weightG: 236,
      dropMm: 8,
      materials: ["Engineered knit upper", "Recycled 40% mesh lining", "Foam midsole with carbon-infused plate"],
      features: ["Sock-like heel lock", "Reflective heel tab", "Seamless toe box"],
      fit: "True to size. Choose a half size up for a roomier toe box.",
      care: "Spot clean with cool water and a soft brush. Air dry away from heat.",
    },
    reviews: [
      { author: "Maya R.", rating: 5, title: "Best daily trainer I've owned", body: "Light, breathable and the heel lock is excellent. Ran a half marathon in them without a single hot spot." },
      { author: "Tom K.", rating: 4, title: "Great fit, runs slightly warm", body: "Comfortable from the first mile. The knit is very breathable, which is great in summer." },
    ],
  },
  {
    slug: "urban-glide",
    name: "Urban Glide",
    tagline: "Street-ready everyday low",
    description:
      "Clean lines and a cushioned heel make the Urban Glide the easiest pair to wear from the studio to the subway.",
    priceCents: 12900,
    upperColor: "#26313f",
    accentColor: "#22d3ee",
    soleColor: "#e5e7eb",
    sizes: [6, 7, 8, 9, 10, 11, 12, 13],
    featured: true,
    details: {
      weightG: 282,
      dropMm: 10,
      materials: ["Full-grain nubuck upper", "Textile lining", "Rubber outsole with EVA cushioning"],
      features: ["Padded collar", "Removable insole", "Anti-slip tread"],
      fit: "True to size with a standard width. Wide-fit option available in store.",
      care: "Wipe with a damp cloth. Use a nubuck eraser for scuffs.",
    },
    reviews: [
      { author: "Priya S.", rating: 5, title: "My go-to pair for the city", body: "Looks sharp with everything and my feet are fine after a full day of walking." },
      { author: "Leo M.", rating: 4, title: "Solid, a little stiff at first", body: "Broke in within a week. Good grip on wet pavement." },
    ],
  },
  {
    slug: "trail-vector",
    name: "Trail Vector",
    tagline: "Grip for the rough stuff",
    description:
      "Aggressive lugs, a rock plate and a reinforced toe cap keep you planted on wet roots and loose gravel.",
    priceCents: 16900,
    upperColor: "#4d5d31",
    accentColor: "#facc15",
    soleColor: "#1c1917",
    sizes: [7, 8, 9, 10, 11],
    featured: true,
    details: {
      weightG: 318,
      dropMm: 6,
      materials: ["Ripstop synthetic upper", "Water-resistant membrane", "Multi-directional lug outsole"],
      features: ["Rock plate", "Reinforced toe cap", "Gaiter hook"],
      fit: "Runs a touch narrow. Consider a half size up for hiking socks.",
      care: "Brush off mud when dry. Reproof the upper every few months.",
    },
    reviews: [
      { author: "Nadia F.", rating: 5, title: "Confident on wet rock", body: "The lugs bite well on slick roots. The rock plate makes a real difference on rocky descents." },
      { author: "Sam D.", rating: 4, title: "Excellent grip, firm ride", body: "Less cushioned than I expected, but for technical trails it's exactly what I want." },
    ],
  },
  {
    slug: "court-pulse",
    name: "Court Pulse",
    tagline: "Tonal leather, sharp profile",
    description:
      "A low-profile court silhouette in tonal leather with a stable base for quick lateral movement.",
    priceCents: 11900,
    upperColor: "#f5f5f4",
    accentColor: "#111827",
    soleColor: "#ffffff",
    sizes: [6, 7, 8, 9, 10, 11, 12],
    featured: false,
    details: {
      weightG: 265,
      dropMm: 4,
      materials: ["Tumbled leather upper", "Cotton lining", "Gum-blend cupsole"],
      features: ["Low-profile heel", "Stable lateral base", "Perforated toe box"],
      fit: "True to size. Snug heel, comfortable forefoot.",
      care: "Clean with leather cleaner. Keep out of prolonged rain.",
    },
    reviews: [
      { author: "Hana L.", rating: 5, title: "Clean and comfortable", body: "The tonal look is very refined and the base feels stable when I change direction." },
    ],
  },
  {
    slug: "ridge-high",
    name: "Ridge High",
    tagline: "Rugged high-top boot",
    description:
      "Full-grain leather and a waterproof membrane for cold mornings and muddy trails. Ankle support where you need it.",
    priceCents: 18900,
    upperColor: "#8b5e3c",
    accentColor: "#f97316",
    soleColor: "#292524",
    sizes: [8, 9, 10, 11, 12],
    featured: false,
    details: {
      weightG: 462,
      dropMm: 12,
      materials: ["Full-grain leather", "Waterproof membrane", "Vibram-style lug outsole"],
      features: ["Ankle support collar", "Gusseted tongue", "Leather pull tab"],
      fit: "Allow a thumb's width at the toe. Lace snug at the ankle.",
      care: "Condition the leather twice a year. Dry slowly at room temperature.",
    },
    reviews: [
      { author: "Iris B.", rating: 5, title: "Dry all winter", body: "Stayed dry through a wet week of commuting. The collar gives real ankle support." },
      { author: "Owen J.", rating: 4, title: "Heavy but worth it", body: "Expect a break-in period. Once softened it is very comfortable on long walks." },
    ],
  },
  {
    slug: "neon-drift",
    name: "Neon Drift",
    tagline: "Night-run statement pair",
    description:
      "Matte black mesh with reflective accents that catch every headlight. The loudest pair in the collection.",
    priceCents: 15500,
    upperColor: "#111111",
    accentColor: "#a3e635",
    soleColor: "#27272a",
    sizes: [7, 8, 9, 10, 11, 12],
    featured: true,
    details: {
      weightG: 248,
      dropMm: 8,
      materials: ["Matte mesh upper", "Reflective 3M-style overlays", "Responsive foam midsole"],
      features: ["Full-length reflective panels", "Quick-lace system", "Breathable tongue"],
      fit: "True to size. Narrow heel, roomy toe box.",
      care: "Hand wash with mild soap. Do not tumble dry.",
    },
    reviews: [
      { author: "Caleb W.", rating: 5, title: "Visible from across the street", body: "The reflective panels light up under car headlights. Light and comfortable for night runs." },
      { author: "Ava T.", rating: 4, title: "Striking colourway", body: "Gets compliments everywhere. Mesh is breathable enough for summer evenings." },
    ],
  },
];
