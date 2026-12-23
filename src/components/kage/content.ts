import type { MaskKind } from "./MaskArt";

export const NAV_LINKS = [
  { href: "#origins", label: "Origins" },
  { href: "#craft", label: "Craft" },
  { href: "#collection", label: "Collection" },
  { href: "#discover", label: "Discover" },
] as const;

// Story passages shown over the hero. Each sits in a hold of the camera orbit, opposite the character.
// `start`/`end` are positions on the hero timeline (0 to 1). `side` is where the text sits.
export const STORY = [
  {
    start: 0.2,
    end: 0.34,
    side: "left",
    mask: "ko-omote",
    kicker: "壱 · The face",
    title: "Every mask begins as an absence.",
    body: "A carver removes wood until only a feeling remains. What is left is not a face, but the space where one could be.",
  },
  {
    start: 0.42,
    end: 0.58,
    side: "right",
    mask: "hannya",
    kicker: "弐 · The shadow",
    title: "Seen from behind, we are all strangers.",
    body: "Kage means shadow. It is the part of us that follows quietly, and the part a mask was always made to hold.",
  },
  {
    start: 0.66,
    end: 0.82,
    side: "left",
    mask: "kitsune",
    kicker: "参 · The turn",
    title: "Tilt it to the light, and it smiles.",
    body: "Lower it, and it grieves. One carving holds every mood, waiting for the angle that wakes it.",
  },
] as const satisfies ReadonlyArray<{
  start: number;
  end: number;
  side: "left" | "right";
  mask: MaskKind;
  kicker: string;
  title: string;
  body: string;
}>;

export const CRAFT_STEPS = [
  { number: "01", title: "Hinoki", body: "A block of Japanese cypress rests for years, until the grain stops moving." },
  { number: "02", title: "Carving", body: "Dozens of chisels find the brow, the cheek, the breath of the mouth." },
  { number: "03", title: "Gofun", body: "Layer upon layer of crushed-shell white, each sanded to a skin-soft glow." },
  { number: "04", title: "Ink & leaf", body: "Hair drawn one line at a time. Gold leaf laid where the light should catch." },
] as const;

export const COLLECTION: ReadonlyArray<{
  kind: MaskKind;
  name: string;
  jp: string;
  line: string;
  mood: string;
}> = [
  { kind: "ko-omote", name: "Ko-omote", jp: "小面", line: "Youth, held in a half-smile that shifts with every breath.", mood: "Calm" },
  { kind: "hannya", name: "Hannya", jp: "般若", line: "Jealousy turned to horn and gold. Fury, and the grief beneath it.", mood: "Fierce" },
  { kind: "kitsune", name: "Kitsune", jp: "狐", line: "The fox spirit: messenger, trickster, keeper of thresholds.", mood: "Cunning" },
  { kind: "oni", name: "Oni", jp: "鬼", line: "A guardian with a storm for a face, chasing misfortune from the door.", mood: "Bold" },
  { kind: "tengu", name: "Tengu", jp: "天狗", line: "Mountain sage in black lacquer, proud as the peaks it watches.", mood: "Proud" },
];
