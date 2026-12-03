import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import joditHero from "../../assets/optimized/jodit-hero.webp";
import fitobacHero from "../../assets/optimized/fitobac-hero.webp";
import hepoHero from "../../assets/optimized/hepo-hero.webp";
import stressHero from "../../assets/optimized/stressdip-hero.webp";
import varicasiaHero from "../../assets/optimized/varicasia-hero.webp";

// Copy is unchanged from the previous hero carousel.
// The client's three promises: shown as a callout on each slide and all together in the strip below.
const CLAIMS = [
  { big: "70–80%", text: "of patients report joy of relief from the start" },
  { title: "From Agony to bliss", text: "Curated to cure/manage chronic afflictions" },
  { title: "Maximum clinical outcomes", text: "Ayurvedic Products designed to provide maximum clinical outcomes" },
];
const SLIDES = [
  {
    id: "jodit",
    seal: { x: -83, y: -45 }, // seal spot on clear background, px from the image column's top-left
    product: "Jodit",
    area: "Bone & Joint Care",
    tab: "Bone & Joint",
    headline: "Ayurveda Redesigned for Bone & Joint Health",
    line: "Jodit helps reduce pain and stiffness and supports better mobility.",
    claim: { title: "Joy of relief from the start", sub: "As reported by 70 to 80% patients" },
    wideImage: joditHero,
    wideAlt: "Jodit Caplets packs with Ayurvedic herbs, beside an illustrated knee joint",
    badges: ["Ayurvedic formulation", "Clinically oriented", "Trusted by physicians"],
    to: "/doctors/jodit-caplets",
  },
  {
    id: "fitobac",
    seal: { x: -198, y: -45 }, // seal spot on clear background, px from the image column's top-left
    product: "Fitobac",
    area: "Herbal Antibiotic",
    tab: "Herbal Antibiotic",
    headline: "Broad-Spectrum Ayurvedic Antimicrobial Support",
    line: "Fitobac is used for respiratory, urinary, GI tract and skin infections, with antibacterial, antifungal, antiviral and antiprotozoal action.",
    claim: { title: "From Agony to bliss.", sub: "Curated to cure/manage chronic afflictions." },
    wideImage: fitobacHero,
    wideRatio: "1184 / 887",
    fade: "tight",
    wideAlt: "Fitobac Caplets packs and blister with Ayurvedic herbs, ginger and amla",
    badges: ["Ayurvedic formulation", "Clinically oriented", "Trusted by physicians"],
    to: "/doctors/fitobac-caplets",
  },
  {
    id: "hepo",
    seal: { x: -98, y: -45 }, // seal spot on clear background, px from the image column's top-left
    product: "Hepo-TS",
    area: "Liver Care",
    tab: "Liver",
    headline: "Ayurvedic Support for Healthy Liver Function",
    line: "Hepo-TS helps maintain liver health and supports detoxification and overall metabolic balance.",
    claim: { title: "Maximum clinical outcomes", sub: "Ayurvedic Products designed to provide maximum clinical outcomes" },
    wideImage: hepoHero,
    wideAlt: "Hepo-TS Caplets packs with Ayurvedic herbs and amla, beside an illustrated liver",
    badges: ["Ayurvedic formulation", "Clinically oriented", "Trusted by physicians"],
    to: "/doctors/hepo-ts-caplets",
  },
  {
    id: "stressdip",
    seal: { x: 102, y: -5 }, // seal spot on clear background, px from the image column's top-left
    product: "StressDIP",
    area: "Stress & Anxiety",
    tab: "Stress & Anxiety",
    headline: "When stress levels rise, choose a calmer routine",
    line: "StressDIP Caplets + Gel work together to calm stress, ease anxiety and support restful sleep.",
    note: "Combo pack: StressDIP Caplets and StressDIP Gel",
    claim: { title: "Maximum clinical outcomes", sub: "Ayurvedic Products designed to provide maximum clinical outcomes" },
    wideImage: stressHero,
    wideRatio: "971 / 864",
    wideAlt: "StressDIP Caplets pack and StressDIP Gel tube on stone with lavender",
    badges: ["Caplets + topical gel", "Ayurvedic formulation", "Order online"],
    linkText: "View StressDIP Combo Pack",
    to: "/product/stressdip-kit",
  },
  {
    id: "varicasia",
    seal: { x: 102, y: -5 }, // seal spot on clear background, px from the image column's top-left
    product: "Varicasia",
    area: "Varicose Veins",
    tab: "Vascular",
    headline: "For varicose veins & chronic venous insufficiency",
    line: "Varicasia Caplets + Gel work together to strengthen veins, improve circulation and ease leg pain and swelling.",
    note: "30-day caplets pack and topical gel",
    claim: { title: "From Agony to bliss.", sub: "Curated to cure/manage chronic afflictions." },
    wideImage: varicasiaHero,
    wideRatio: "971 / 864",
    wideAlt: "Varicasia Caplets pack and Varicasia Gel tube on stone with lavender",
    badges: ["Caplets + topical gel", "Ayurvedic formulation", "Order online"],
    linkText: "View Varicasia Combo Pack",
    to: "/product/varicasia-combo-pack",
  },
];

const INTERVAL_MS = 7000;

const HomeHero = () => {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);
  const slide = SLIDES[index];
  const autoplay = !reduceMotion && !paused;

  useEffect(() => {
    if (!autoplay) return undefined;
    timer.current = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
    return () => clearTimeout(timer.current);
  }, [index, autoplay]);

  const fade = reduceMotion
    ? { initial: false, animate: { opacity: 1 }, exit: { opacity: 1 } }
    : { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.6 } };

  return (
    <section
      className="hm-hero"
      aria-roledescription="carousel"
      aria-label="Featured formulations"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={`hm-hero__stage${slide.wideImage ? " is-banner" : ""}${slide.fade === "tight" ? " is-tight" : ""}`}>
      <AnimatePresence>
        {slide.wideImage && (
          <motion.div key={`bg-${slide.id}`} className="hm-hero__bg" aria-hidden="true" {...fade}>
            <img src={slide.wideImage} alt="" width="1174" height="887" />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="hm-wrap hm-hero__grid">
        <div className="hm-hero__copy">
          <AnimatePresence mode="wait">
            <motion.div key={slide.id} {...fade} aria-live={autoplay ? "off" : "polite"}>
              <p className="hm-hero__area">{slide.area}</p>
              <h2 className="hm-hero__headline">{slide.headline}</h2>
              <p className="hm-hero__line">{slide.line}</p>
              {slide.note && <p className="hm-hero__note">{slide.note}</p>}
              {slide.claim && (
                <div className="hm-hero__claim">
                  <p className="hm-hero__claim-title">{slide.claim.title}</p>
                  <p className="hm-hero__claim-sub">{slide.claim.sub}</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="hm-hero__actions">
            <Link to="/combo-packs" className="hm-btn hm-btn--solid">Shop combo packs</Link>
            <Link to="/doctors" className="hm-btn hm-btn--line">D2D range for doctors</Link>
          </div>
          {slide.badges && (
            <ul className="hm-hero__badges">
              {slide.badges.map((b) => <li key={b}>{b}</li>)}
            </ul>
          )}
          <Link to={slide.to} className="hm-hero__product-link">
            {slide.linkText || `See ${slide.product} details`}
          </Link>
        </div>

        <div className="hm-hero__media">
          <p className="hm-seal" style={slide.seal ? { "--seal-x": `${slide.seal.x}px`, "--seal-y": `${slide.seal.y}px` } : undefined}>
            <span className="hm-seal__num">70–80%</span>
            <span className="hm-seal__text">patients report joy of relief from the start</span>
          </p>
          <AnimatePresence mode="wait">
            {slide.wideImage ? (
              <motion.figure key={slide.id} className="hm-hero__wide" style={slide.wideRatio ? { aspectRatio: slide.wideRatio } : undefined} {...fade}>
                <img src={slide.wideImage} alt={slide.wideAlt} width="1174" height="887" fetchpriority={index === 0 ? "high" : "auto"} />
              </motion.figure>
            ) : (
            <motion.div key={slide.id} className="hm-hero__pair" {...fade}>
              <figure className="hm-hero__frame hm-hero__frame--product">
                <img src={slide.productImage} alt={`${slide.product} pack`} width="1200" height="1490" fetchpriority={index === 0 ? "high" : "auto"} />
              </figure>
              <figure className="hm-hero__frame hm-hero__frame--life">
                <img
                  src={slide.lifeImage}
                  alt=""
                  width="1200"
                  height="1490"
                  style={slide.lifePosition ? { objectPosition: slide.lifePosition } : undefined}
                />
              </figure>
            </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      </div>

      <div className="hm-wrap">
        <div className="hm-hero__rail" role="tablist" aria-label="Choose a formulation">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              className={`hm-hero__tab${i === index ? " is-active" : ""}`}
              onClick={() => setIndex(i)}
            >
              <span className="hm-hero__tab-bar" aria-hidden="true">
                {i === index && (
                  <span
                    key={`${s.id}-${index}`}
                    className={`hm-hero__tab-fill${autoplay ? " is-running" : ""}`}
                    style={{ animationDuration: `${INTERVAL_MS}ms` }}
                  />
                )}
              </span>
              <span className="hm-hero__tab-name">{s.product}</span>
              <span className="hm-hero__tab-area">{s.tab || s.area}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="hm-claims">
        <ul className="hm-wrap hm-claims__list" aria-label="Why patients choose Eucrasia">
          {CLAIMS.map((c) => (
            <li key={c.text} className="hm-claims__item">
              {c.big ? <p className="hm-claims__big">{c.big}</p> : <p className="hm-claims__title">{c.title}</p>}
              <p className="hm-claims__text">{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default HomeHero;
