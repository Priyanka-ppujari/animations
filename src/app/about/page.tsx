import type { Metadata } from "next";
import Link from "next/link";
import { RevealText } from "@/components/ui/RevealText";
import { MagneticLink } from "@/components/ui/MagneticLink";

export const metadata: Metadata = {
  title: "About",
  description: "How SOLEVERSE designs, tests and builds performance footwear.",
};

const PROCESS = [
  {
    step: "Scan",
    body: "We capture foot shape in 3D across 2,000 athletes, then map pressure points during real runs and walks.",
  },
  {
    step: "Model",
    body: "Every upper, plate and sole is modelled digitally first. We iterate in simulation before a single pair is cut.",
  },
  {
    step: "Build",
    body: "Prototypes are hand-finished in small batches. Each batch is checked for weight, flex and bond strength.",
  },
  {
    step: "Test",
    body: "Pairs are worn on 40 surfaces, from wet city stone to loose alpine scree, and reviewed by our athlete panel.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-24 pt-40 sm:px-8">
        <p className="text-[11px] uppercase tracking-[0.35em] text-accent">About SOLEVERSE</p>
        <RevealText
          as="h1"
          text="Footwear engineered like a machine, worn like a second skin"
          className="mt-6 max-w-5xl font-display text-[clamp(2.6rem,7vw,6.5rem)] font-bold uppercase leading-[0.92] tracking-tight"
        />
      </section>

      <section className="border-y border-white/10 bg-zinc-950">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-8 lg:grid-cols-2">
          <p className="font-display text-2xl leading-snug tracking-tight text-zinc-200 sm:text-3xl">
            SOLEVERSE started in a garage with a single question: why do good running shoes still feel like compromises?
          </p>
          <div className="flex flex-col gap-6 leading-relaxed text-zinc-400">
            <p>
              We set out to build footwear with the rigour of a lab and the restraint of a studio. Fewer models, each one
              engineered to the last gram and the last millimetre of drop.
            </p>
            <p>
              Our materials are chosen for what they do, not how they look. Where a recycled knit performs as well as a
              virgin one, we use it. Where it does not, we say so.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-28 sm:px-8">
        <p className="text-[11px] uppercase tracking-[0.35em] text-accent">Process</p>
        <RevealText
          text="Scan. Model. Build. Test."
          className="mt-3 font-display text-4xl font-bold uppercase tracking-tight sm:text-6xl"
        />

        <ol className="mt-16 grid gap-px overflow-hidden rounded-[28px] border border-white/10 bg-white/10 md:grid-cols-4">
          {PROCESS.map((item, index) => (
            <li key={item.step} className="group flex flex-col gap-6 bg-zinc-950 p-8 transition-colors hover:bg-zinc-900">
              <span className="font-display text-5xl font-bold text-zinc-700 transition-colors group-hover:text-accent">
                0{index + 1}
              </span>
              <h3 className="font-display text-xl font-semibold">{item.step}</h3>
              <p className="text-sm leading-relaxed text-zinc-400">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-28 sm:px-8">
        <div className="flex flex-col gap-8 rounded-[32px] border border-white/10 bg-zinc-900/50 p-10 md:flex-row md:items-center md:justify-between sm:p-16">
          <div className="flex flex-col gap-3">
            <p className="font-display text-3xl font-bold uppercase tracking-tight">See the layers for yourself</p>
            <p className="text-zinc-400">Open any product and use the explode view to take it apart in 3D.</p>
          </div>
          <div className="flex gap-4">
            <MagneticLink
              href="/shop"
              className="inline-flex h-14 items-center rounded-full bg-accent px-8 text-sm font-semibold text-zinc-950"
            >
              Shop the collection
            </MagneticLink>
            <Link href="/" className="inline-flex h-14 items-center rounded-full border border-white/15 px-8 text-sm font-medium text-white hover:border-white/40">
              Home
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
