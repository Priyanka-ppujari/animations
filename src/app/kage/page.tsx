import type { Metadata } from "next";
import { KageExperience } from "@/components/kage/KageExperience";
import "./kage.css";

export const metadata: Metadata = {
  title: { absolute: "KAGE — Japanese Masks" },
  description: "KAGE is a showcase of Japanese masks: Noh, Hannya, Kitsune, Oni and Tengu, and our signature mask carved for the face you keep hidden.",
};

export default function KagePage() {
  return <KageExperience />;
}
