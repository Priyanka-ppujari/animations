"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { KageHero } from "./KageHero";
import { MaskArt, type MaskKind } from "./MaskArt";
import { COLLECTION, CRAFT_STEPS, NAV_LINKS } from "./content";

// three.js loads only in the browser, after the hero is on screen.
const MaskStage = dynamic(() => import("./MaskStage"), { ssr: false });

function scrollToId(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}

export function KageExperience() {
  const headerRef = useRef<HTMLElement>(null);
  const [chosen, setChosen] = useState<MaskKind | null>(null);
  const chosenMask = COLLECTION.find((mask) => mask.kind === chosen);

  const choose = (kind: MaskKind) => {
    setChosen(kind);
    scrollToId("discover");
  };

  return (
    <div className="kage-root">
      <a href="#origins" className="kage-skip">
        Skip the intro
      </a>

      <header ref={headerRef} className="kage-header" data-solid="false">
        <a href="#top" className="kage-logo" aria-label="KAGE, back to top">
          KAGE <span lang="ja">影</span>
        </a>
        <nav aria-label="Sections">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main>
        <KageHero headerRef={headerRef} />

        <MaskStage />

        {/* One shared 3D mask travels through these three sections. */}
        <div id="mask-track">
          <section id="origins" className="kage-section kage-section--left" aria-labelledby="origins-title">
            <div className="kage-copy">
              <p className="kage-kicker">Origins · 起源</p>
              <h2 id="origins-title" className="kage-h2">
                Born in candlelight.
              </h2>
              <p>
                In the fourteenth century, Kan&apos;ami and his son Zeami shaped Noh: a theatre of slow steps, chanted verse
                and carved faces, made to be read by flame from the back of the hall.
              </p>
              <p>
                A Noh mask is smaller than the face behind it. The actor&apos;s jaw shows beneath, a reminder that someone is
                always inside the story.
              </p>
              <dl className="kage-stats">
                <div>
                  <dt>Six centuries</dt>
                  <dd>of an unbroken stage tradition</dd>
                </div>
                <div>
                  <dt>200+</dt>
                  <dd>classic Noh mask types</dd>
                </div>
                <div>
                  <dt>One</dt>
                  <dd>face for every feeling</dd>
                </div>
              </dl>
            </div>
          </section>

          <section id="craft" className="kage-section kage-section--right" aria-labelledby="craft-title">
            <div className="kage-copy">
              <p className="kage-kicker">Craftsmanship · 技</p>
              <h2 id="craft-title" className="kage-h2">
                Carved slowly, by hand.
              </h2>
              <p>
                Our signature mask, Kage, is shaped from cypress, sealed in shell-white gofun and finished with ink, violet
                lacquer and gold leaf. Turn it, and the expression turns with you.
              </p>
              <ol className="kage-steps">
                {CRAFT_STEPS.map((step) => (
                  <li key={step.number}>
                    <span>{step.number}</span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section id="collection" className="kage-section kage-section--left kage-section--tall" aria-labelledby="collection-title">
            <div className="kage-copy">
              <p className="kage-kicker">The Collection · 面</p>
              <h2 id="collection-title" className="kage-h2">
                Five faces. Five silences.
              </h2>
              <ul className="kage-collection">
                {COLLECTION.map((mask) => (
                  <li key={mask.kind}>
                    <button type="button" onClick={() => choose(mask.kind)} aria-label={`Choose ${mask.name}`}>
                      <MaskArt kind={mask.kind} className="kage-collection-art" />
                      <span className="kage-collection-text">
                        <span className="kage-collection-name">
                          {mask.name} <span lang="ja">{mask.jp}</span>
                        </span>
                        <span className="kage-collection-line">{mask.line}</span>
                      </span>
                      <span className="kage-collection-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <div className="kage-spacer" aria-hidden="true" />
        </div>

        <section id="discover" className="kage-discover" aria-labelledby="discover-title">
          <p className="kage-kicker">Discover · 発見</p>
          <h2 id="discover-title" className="kage-h2 kage-h2--center">
            Discover your mask
          </h2>
          <p className="kage-discover-lede">Choose the feeling you keep hidden. We will find the face that holds it.</p>

          <div className="kage-moods" role="group" aria-label="Choose a feeling">
            {COLLECTION.map((mask) => (
              <button
                key={mask.kind}
                type="button"
                aria-pressed={chosen === mask.kind}
                onClick={() => setChosen(mask.kind)}
                className="kage-mood"
              >
                {mask.mood}
              </button>
            ))}
          </div>

          <div className="kage-reveal" aria-live="polite">
            {chosenMask ? (
              <div key={chosenMask.kind} className="kage-reveal-card">
                <MaskArt kind={chosenMask.kind} className="kage-reveal-art" title={`${chosenMask.name} mask`} />
                <div className="kage-reveal-text">
                  <p className="kage-kicker">Your mask</p>
                  <h3>
                    {chosenMask.name} <span lang="ja">{chosenMask.jp}</span>
                  </h3>
                  <p>{chosenMask.line}</p>
                  <div className="flex flex-wrap gap-3">
                    <button type="button" className="kage-btn" onClick={() => setChosen(null)}>
                      Choose again
                    </button>
                    <button type="button" className="kage-btn kage-btn--ghost" onClick={() => scrollToId("collection")}>
                      See the collection
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="kage-reveal-empty">
                <span lang="ja">影</span>
                <p>Your mask is waiting in the shadow.</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="kage-footer">
        <a href="#top" className="kage-logo">
          KAGE <span lang="ja">影</span>
        </a>
        <nav aria-label="Footer">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <p>© 2026 KAGE. Masks for the face you keep hidden.</p>
      </footer>
    </div>
  );
}
