"use client";

import Image from "next/image";
import { useEffect, useRef, type RefObject } from "react";
import { MaskArt } from "./MaskArt";
import { STORY } from "./content";
import { approach, clamp, sampleKeyframes, smoothstep, windowAlpha } from "./motion";

// The camera orbit, on the hero timeline (0 to 1).
// x: horizontal offset in vw, r: turn in degrees, shadow: 1 at the back of the orbit (backlit silhouette).
// The character alternates right, left, right, leaving space opposite for the story.
const ORBIT = [
  { p: 0, x: 0, s: 1, r: 0, shadow: 0 },
  { p: 0.08, x: 0, s: 1, r: 0, shadow: 0 },
  { p: 0.19, x: 21, s: 0.96, r: -9, shadow: 0 },
  { p: 0.34, x: 21, s: 0.96, r: -11, shadow: 0 },
  { p: 0.43, x: -21, s: 0.94, r: 0, shadow: 1 },
  { p: 0.57, x: -21, s: 0.94, r: 0, shadow: 1 },
  { p: 0.66, x: 21, s: 0.96, r: 11, shadow: 0 },
  { p: 0.82, x: 21, s: 0.96, r: 9, shadow: 0 },
  { p: 0.93, x: 0, s: 1, r: 0, shadow: 0 },
  { p: 1, x: 0, s: 1, r: 0, shadow: 0 },
];
const ORBIT_KEYS: Array<"x" | "s" | "r" | "shadow"> = ["x", "s", "r", "shadow"];

// Petals are placed once at module load so rendering stays deterministic.
// Values are rounded so the server and browser serialise identical styles.
const round = (value: number) => Math.round(value * 10) / 10;
const PETALS = Array.from({ length: 18 }, (_, i) => {
  const seed = Math.sin(i * 91.7) * 10000;
  const rand = seed - Math.floor(seed);
  return {
    left: round((i * 37 + rand * 30) % 100),
    delay: round(-((i * 1.7) % 14)),
    duration: round(11 + rand * 9),
    size: Math.round(6 + rand * 7),
    drift: round((rand - 0.5) * 30),
    light: i % 3 === 0,
  };
});

type KageHeroProps = { headerRef: RefObject<HTMLElement | null> };

export function KageHero({ headerRef }: KageHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const farRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);
  const moonRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const duskRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const storyRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrowQuery = window.matchMedia("(max-width: 767px)");
    let smooth: number | null = null;
    let headerAlpha = 1;
    let last = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      // Capped so a stalled tab does not jump, but loose enough that slow devices still settle in ~1.5s.
      const dt = Math.min(0.12, (now - last) / 1000);
      last = now;
      frame = requestAnimationFrame(tick);
      const hero = heroRef.current;
      if (!hero) return;

      const reduced = reducedQuery.matches;
      const narrow = narrowQuery.matches;
      const vh = window.innerHeight;
      const rect = hero.getBoundingClientRect();
      const target = clamp(-rect.top / Math.max(1, rect.height - vh));

      // Inertia: the timeline glides toward the scroll position and settles over ~1.5s. No scroll locking.
      smooth = smooth === null || reduced ? target : approach(smooth, target, dt, 0.42);
      const p = smooth;

      // Header: fades with the intro, returns once the hero is behind us.
      const intro = 1 - smoothstep(0.004, 0.06, p);
      const pastHero = rect.bottom <= vh * 1.02;
      headerAlpha = approach(headerAlpha, pastHero ? 1 : intro, dt, reduced ? 0 : 0.12);
      const header = headerRef.current;
      if (header) {
        header.style.opacity = headerAlpha.toFixed(3);
        header.style.filter = reduced ? "" : `blur(${((1 - headerAlpha) * 8).toFixed(2)}px)`;
        header.style.pointerEvents = headerAlpha > 0.4 ? "auto" : "none";
        header.dataset.solid = pastHero ? "true" : "false";
      }

      if (rect.bottom < 0 || rect.top > vh) return;

      const theta = p * Math.PI * 2;
      const sin = Math.sin(theta);
      const orbit = sampleKeyframes(ORBIT, p, ORBIT_KEYS);
      const xScale = narrow ? 0 : 1;
      const t = now / 1000;

      // Parallax layers move against the orbit, which sells the camera travelling around the figure.
      if (farRef.current) farRef.current.style.transform = `translate3d(${(-sin * 5).toFixed(3)}vw,0,0)`;
      if (nearRef.current) nearRef.current.style.transform = `translate3d(${(-sin * 13).toFixed(3)}vw,0,0)`;
      if (moonRef.current)
        moonRef.current.style.transform = `translate3d(${(-sin * 9).toFixed(3)}vw,${((1 - Math.cos(theta)) * 2).toFixed(3)}vh,0)`;
      if (sweepRef.current) sweepRef.current.style.transform = `translate3d(${(sin * 22).toFixed(3)}vw,0,0)`;
      if (duskRef.current) duskRef.current.style.opacity = (orbit.shadow * 0.45).toFixed(3);

      const headline = headlineRef.current;
      if (headline) {
        // The title returns as the orbit closes, so the end frame matches the opening composition.
        const h = Math.max(intro, smoothstep(0.94, 0.995, p));
        headline.style.opacity = h.toFixed(3);
        headline.style.filter = reduced ? "" : `blur(${((1 - h) * 14).toFixed(2)}px)`;
        headline.style.transform = `translate3d(0,${(-(1 - h) * 3).toFixed(3)}vh,0)`;
      }
      const ui = uiRef.current;
      if (ui) {
        ui.style.opacity = intro.toFixed(3);
        ui.style.filter = reduced ? "" : `blur(${((1 - intro) * 10).toFixed(2)}px)`;
        ui.style.transform = `translate3d(0,${((1 - intro) * 2).toFixed(3)}vh,0)`;
        ui.style.visibility = intro < 0.02 ? "hidden" : "visible";
      }

      const figure = figureRef.current;
      if (figure) {
        figure.style.transform = `translate3d(calc(-50% + ${(orbit.x * xScale).toFixed(3)}vw),0,0) rotateY(${(orbit.r * xScale).toFixed(3)}deg) scale(${orbit.s.toFixed(4)})`;
      }
      // Idle life: breathing and a slow weight shift, slightly stronger during the holds.
      const hold = 1 - Math.min(1, Math.abs(orbit.r) / 11);
      const breathe = reduced ? 0 : Math.sin(t * 1.6) * 0.006;
      const sway = reduced ? 0 : Math.sin(t * 0.55) * (0.5 + (1 - hold) * 0.5);
      if (bodyRef.current) bodyRef.current.style.transform = `rotate(${sway.toFixed(3)}deg) scale(${(1 - breathe * 0.3).toFixed(4)},${(1 + breathe).toFixed(4)})`;
      if (lightRef.current) lightRef.current.style.opacity = (1 - orbit.shadow).toFixed(3);
      if (shadowRef.current) shadowRef.current.style.opacity = orbit.shadow.toFixed(3);

      STORY.forEach((story, index) => {
        const el = storyRefs.current[index];
        if (!el) return;
        const a = windowAlpha(p, story.start, story.end);
        el.style.opacity = a.toFixed(3);
        el.style.visibility = a < 0.01 ? "hidden" : "visible";
        el.style.filter = reduced ? "" : `blur(${((1 - a) * 8).toFixed(2)}px)`;
        el.style.setProperty("--rise", `${((1 - a) * 28).toFixed(2)}px`);
      });
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [headerRef]);

  return (
    <section ref={heroRef} id="top" className="kage-hero" aria-label="KAGE">
      <div className="kage-stage">
        {/* Night sky, moon and two mountain ridges */}
        <div className="kage-sky" />
        <div ref={moonRef} className="kage-moon" />
        <div ref={farRef} className="kage-ridge kage-ridge--far">
          <svg viewBox="0 0 1500 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 300 L0 190 L120 150 L220 175 L340 110 L430 150 L520 120 L640 170 L760 90 L880 160 L980 130 L1100 175 L1220 120 L1330 160 L1500 140 L1500 300Z" />
          </svg>
        </div>
        <div className="kage-mist kage-mist--a" />
        <div ref={nearRef} className="kage-ridge kage-ridge--near">
          <svg viewBox="0 0 1500 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 300 L0 230 C120 200 200 240 320 210 C440 180 520 230 640 220 C780 205 860 250 980 228 C1120 200 1220 244 1340 222 C1420 208 1460 214 1500 220 L1500 300Z" />
          </svg>
        </div>
        <div ref={sweepRef} className="kage-sweep" />

        <h1 ref={headlineRef} className="kage-headline">
          <svg viewBox="0 0 1000 230" aria-hidden="true">
            <defs>
              <linearGradient id="kage-title" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f3efff" />
                <stop offset="1" stopColor="#8f80c4" />
              </linearGradient>
            </defs>
            <text x="500" y="200" textAnchor="middle" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="url(#kage-title)">
              KAGE
            </text>
          </svg>
          <span className="sr-only">KAGE</span>
        </h1>

        <div className="kage-floor" />
        {/* The figure sits in front of the headline, so the title reads as layered behind her. */}
        <div ref={figureRef} className="kage-figure">
          <div ref={bodyRef} className="kage-body">
            <div ref={lightRef} className="kage-figure-img">
              <Image
                src="/kage/character.webp"
                alt="The KAGE character: silver twin tails, violet eyes, dark cardigan over a violet plaid dress"
                fill
                priority
                sizes="(max-width: 767px) 80vw, 72vh"
              />
            </div>
            <div ref={shadowRef} className="kage-figure-img" style={{ opacity: 0 }}>
              <Image src="/kage/character-shadow.webp" alt="" fill sizes="(max-width: 767px) 80vw, 72vh" />
            </div>
          </div>
        </div>
        <div ref={duskRef} className="kage-dusk" />

        <div className="kage-petals" aria-hidden="true">
          {PETALS.map((petal, i) => (
            <span
              key={i}
              style={{
                left: `${petal.left}%`,
                width: `${petal.size}px`,
                height: `${Math.round(petal.size * 0.7)}px`,
                animationDelay: `${petal.delay}s`,
                animationDuration: `${petal.duration}s`,
                ["--drift" as string]: `${petal.drift}vw`,
                background: petal.light ? "#efeaff" : "#b9a7ee",
              }}
            />
          ))}
        </div>

        {STORY.map((story, index) => (
          <div
            key={story.title}
            ref={(el) => {
              storyRefs.current[index] = el;
            }}
            className={`kage-story kage-story--${story.side}`}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <MaskArt kind={story.mask} className="kage-story-mask" />
            <div>
              <p className="kage-kicker">{story.kicker}</p>
              <h2 className="kage-story-title">{story.title}</h2>
              <p className="kage-story-body">{story.body}</p>
            </div>
          </div>
        ))}

        <div className="kage-vignette" />

        <div ref={uiRef} className="kage-intro">
          <div className="kage-hero-ui">
            <p className="kage-tagline">
              Japanese masks, carved for the face you keep hidden. <span lang="ja">影</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#collection" className="kage-btn">
                View the collection
              </a>
              <a href="#discover" className="kage-btn kage-btn--ghost">
                Discover your mask
              </a>
            </div>
          </div>
          <div className="kage-scroll-cue" aria-hidden="true">
            <span>Scroll</span>
            <i />
          </div>
        </div>
      </div>
    </section>
  );
}
