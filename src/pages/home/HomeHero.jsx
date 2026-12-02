import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import joditHero from "../../assets/optimized/jodit-hero.webp";
import fitobacProduct from "../../assets/optimized/1.png";
import fitobacLife from "../../assets/optimized/2.png";
import hepoHero from "../../assets/optimized/hepo-hero.webp";
import stressProduct from "../../assets/optimized/stressdip.png";
import stressLife from "../../assets/optimized/exb.png";

// Copy is unchanged from the previous hero carousel.
const SLIDES = [
  {
    id: "jodit",
    product: "Jodit",
    area: "Bone & Joint Care",
    tab: "Bone & Joint",
    headline: "Ayurveda Redesigned for Bone & Joint Health",
    line: "Jodit helps reduce pain and stiffness and supports better mobility.",
    note: "Joy of relief from the start (as reported by 70 to 80% patients)",
    wideImage: joditHero,
    wideAlt: "Jodit Caplets packs with Ayurvedic herbs, beside an illustrated knee joint",
    badges: ["Ayurvedic formulation", "Clinically oriented", "Trusted by physicians"],
    to: "/doctors/jodit-caplets",
  },
  {
    id: "fitobac",
    product: "Fitobac",
    area: "Herbal Antibiotic",
    headline: "From Agony to bliss",
    line: "Curated to cure/manage chronic afflictions",
    productImage: fitobacProduct,
    lifeImage: fitobacLife,
    to: "/doctors/fitobac-caplets",
  },
  {
    id: "hepo",
    product: "Hepo-TS",
    area: "Liver Care",
    tab: "Liver",
    headline: "Ayurvedic Support for Healthy Liver Function",
    line: "Hepo-TS helps maintain liver health and supports detoxification and overall metabolic balance.",
    note: "Ayurvedic Products designed to provide maximum clinical outcomes",
    wideImage: hepoHero,
    wideAlt: "Hepo-TS Caplets packs with Ayurvedic herbs and amla, beside an illustrated liver",
    badges: ["Ayurvedic formulation", "Clinically oriented", "Trusted by physicians"],
    to: "/doctors/hepo-ts-caplets",
  },
  {
    id: "stressdip",
    product: "StressDIP",
    area: "Stress & Anxiety",
    headline: "From Anxious to Exuberance",
    line: "Delivering an Assurance and Beyond",
    productImage: stressProduct,
    lifeImage: stressLife,
    lifePosition: "center top",
    to: "/product/stressdip-kit",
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
      <div className={`hm-hero__stage${slide.wideImage ? " is-banner" : ""}`}>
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
            See {slide.product} details
          </Link>
        </div>

        <div className="hm-hero__media">
          <AnimatePresence mode="wait">
            {slide.wideImage ? (
              <motion.figure key={slide.id} className="hm-hero__wide" {...fade}>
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
    </section>
  );
};

export default HomeHero;
