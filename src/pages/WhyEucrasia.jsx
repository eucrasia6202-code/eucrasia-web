import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { updateSEO } from "../utils/seo";
import { Link } from "react-router-dom";
import "./WhyEucrasia.css";
import { TargetIcon, FlaskIcon, PillIcon, LeafIcon, ArrowRightIcon, ArrowLeftIcon } from "../components/Icons";
import aboutHeroImage from "../assets/optimized/about hero.webp";
import scientificApproachImage from "../assets/optimized/research.webp";

// ── SEO ─────────────────────────────────────────────────
const WHY_SEO = {
  title: "Why Eucrasia | Clinical Potency",
  description:
    "Discover why Eucrasia is the choice for practitioners seeking 10x standardized Ayurvedic extracts with clinical potency.",
  keywords:
    "clinical ayurveda, standardized extracts, Why Eucrasia, herbal precision",
};

// ── DATA ─────────────────────────────────────────────────
const philosophyItems = [
  { Icon: TargetIcon, title: "Specialization over Volume", desc: "We focus on doing a few things exceptionally well, ensuring every Eucrasia caplet is the gold standard in its category." },
  { Icon: FlaskIcon, title: "Concentration over Filler", desc: "By isolating active phytochemicals, we deliver higher therapeutic impact with smaller, easier-to-swallow doses." },
  { Icon: PillIcon, title: "Reliability over Luck", desc: "Standardization removes the guesswork of raw herbs. Every batch delivers the exact same potency, every time." },
];

const rawVsExtract = {
  raw: {
    Icon: LeafIcon,
    label: "Raw Botanicals",
    color: "#94a3b8",
    points: ["Unpredictable Potency", "Industrial Pollutants", "High Volume Dosage", "Low Bioavailability"],
    desc: "Raw herbs contain non-essential fibers and potential contaminants that dilute efficacy and slow down absorption.",
  },
  extract: {
    Icon: FlaskIcon,
    label: "Eucrasia Extracts",
    color: "#059669",
    points: ["Standardized Actives", "10x Concentration", "Rapid Systemic Entry", "Clinical Purity"],
    desc: "Our extracts concentrate the essential alkaloids and antioxidants, delivering precisely what the body needs for rapid restoration.",
  },
};

const benefits = [
  { num: "01", title: "Maximized Potency", text: "Extracts contain phytochemicals in a concentrated form which increases potency." },
  { num: "02", title: "Predictable Outcomes", text: "Standardized extracts ensure a consistent level of specific active compounds leading to reliable, precise and predictable outcomes." },
  { num: "03", title: "Improved Absorption", text: "Modern extraction techniques improve solubility and absorption rates of active ingredients in body." },
  { num: "04", title: "Reduced Side Effects", text: "Extracts used are designed to isolate beneficial compounds and remove potentially unwanted phytochemicals, leading to reduced side effects." },
  { num: "05", title: "Longer Shelf Life", text: "Extracts offer stability and longer shelf life." },
];

const processSteps = [
  {
    step: 1,
    title: "Market Survey",
    desc: "Market survey for the need of a product.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    ),
  },
  {
    step: 2,
    title: "Identify Drawbacks",
    desc: "Drawbacks of existing brands in market.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="20" x2="12" y2="10" />
        <line x1="18" y1="20" x2="18" y2="4" />
        <line x1="6" y1="20" x2="6" y2="16" />
      </svg>
    ),
  },
  {
    step: 3,
    title: "Physician Consultation",
    desc: "Discuss with the large clientele of Ayurvedic Physicians.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    step: 4,
    title: "Dravya Guna Study",
    desc: "Dig deep into the Dravya guna of each suitable herb.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        <path d="M8 7h8" />
        <path d="M8 11h8" />
      </svg>
    ),
  },
  {
    step: 5,
    title: "Small Batch Mfg",
    desc: "Decide the dosage form and manufacture in small batches.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2v7.31" />
        <path d="M14 9.3V1.99" />
        <path d="M8.5 2h7" />
        <path d="M14 9.3a6.5 6.5 0 1 1-4 0" />
        <path d="M10 2v7.31a6.5 6.5 0 0 1-2.5 4.5" />
      </svg>
    ),
  },
  {
    step: 6,
    title: "Clinical Trials",
    desc: "Widely distribute dosage packs of product to Vaidyas for clinical trials.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M16 13H8" />
        <path d="M16 17H8" />
        <path d="M10 9H8" />
      </svg>
    ),
  },
  {
    step: 7,
    title: "Feedback & Refinement",
    desc: "Garner feedback and modify if required.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
        <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
        <path d="M16 21h5v-5" />
      </svg>
    ),
  },
  {
    step: 8,
    title: "Stability Testing",
    desc: "Conduct stability and shelf-life tests.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    step: 9,
    title: "Ayush Licence & Mfg",
    desc: "Procure Ayush licence and manufacture in larger batches.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        <path d="M9 12H4s.55-3.03 2-4a4.55 4.55 0 0 1 4-1" />
      </svg>
    ),
  },
  {
    step: 10,
    title: "Market Release",
    desc: "Stringent Quality control followed by release into market.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
];

const sciencePoints = [
  { title: "Precision Extraction", desc: "Isolating active compounds without degradation." },
  { title: "Clinical Validation", desc: "Formulations tested for efficacy in clinical settings." },
  { title: "Purity Assurance", desc: "Screened for heavy metals, pesticides, and microbial contaminants." },
];

// ── ANIMATION ────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

// ── COMPONENT ────────────────────────────────────────────
const WhyEucrasia = () => {
  const [activeProcess, setActiveProcess] = useState(0);
  const processRef = useRef(null);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    const prevTitle = updateSEO(WHY_SEO, "/why-eucrasia");
    return () => { document.title = prevTitle; };
  }, []);

  return (
    <main className="we2-page" role="main">
      <h1 className="sr-only">Why Eucrasia — Standardized Ayurvedic Extracts &amp; Clinical Formulations</h1>

      {/* ══ 1. IMMERSIVE HERO ══ */}
      <header ref={heroRef} className="we2-hero" aria-labelledby="why-hero-heading">
        {/* Parallax bg */}
        <motion.div className="we2-hero-bg" style={{ y: bgY, opacity: bgOpacity }} aria-hidden="true">
          <img
            src={aboutHeroImage}
            alt="Why Eucrasia — Ayurvedic excellence and standardized herbal extracts"
            className="we2-hero-bg-img"
            loading="lazy"
            decoding="async"
          />
        </motion.div>
        <div className="we2-hero-overlay" aria-hidden="true" />



        <div className="we2-hero-inner">
          <motion.div
            className="we2-hero-content"
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="we2-hero-eyebrow">
              <span className="we2-eyebrow-symbol">✦</span>
              Ayurvedic Excellence
            </motion.span>
            <motion.h2 id="why-hero-heading" variants={fadeUp} className="we2-hero-title font-serif">
              Precision of<br /><em>Extracts</em>
            </motion.h2>
            <motion.div variants={fadeUp} className="we2-hero-philosophy">
              <span className="we2-hero-philosophy-label">Our Philosophy:</span>
              <span className="we2-hero-philosophy-val">Precise Results</span>
            </motion.div>
            <motion.p variants={fadeUp} className="we2-hero-desc">
              At Eucrasia, we believe in the precise results of Extracts and not generalized outcomes of crude herbs.
            </motion.p>
            <motion.div variants={fadeUp} className="we2-hero-cta-row">
              <Link to="/combo-packs" className="we2-btn-primary">Explore Caplets &amp; Combo packs</Link>
              <Link to="/contact" className="we2-btn-ghost inline-flex items-center gap-2"><ArrowRightIcon className="w-4 h-4" /> Contact Us</Link>
            </motion.div>
          </motion.div>


        </div>

        {/* Scroll nudge */}
        <div className="we2-scroll-hint" aria-hidden="true">
          <span className="we2-scroll-line" />
          <span className="we2-scroll-text">scroll</span>
        </div>
      </header>



      {/* ══ 3. PHILOSOPHY — "less is more" ══ */}
      <section id="why-eucrasia" className="we2-philosophy-section">
        <div className="we2-philosophy-inner">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="we2-philosophy-header"
          >
            <span className="we2-chip mb-4">Our Philosophy</span>
            <h2 className="we2-philosophy-title">
              Precise <em>Results</em>
            </h2>
            <p className="we2-philosophy-sub">
              At Eucrasia, we believe in the precise results of Extracts and not generalized outcomes of crude herbs.
            </p>
          </motion.div>

          <motion.div
            className="we2-philosophy-grid"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            {philosophyItems.map((item, i) => (
              <motion.div key={i} className="we2-philosophy-card" whileHover={{ y: -6, transition: { duration: 0.25 } }}>
                <div className="we2-philosophy-icon"><item.Icon className="w-6 h-6" /></div>
                <h3 className="we2-philosophy-card-title">{item.title}</h3>
                <p className="we2-philosophy-card-desc">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>


        </div>
      </section>

      {/* ══ 4. RAW vs EXTRACT — side-by-side comparison ══ */}
      <section className="we2-compare-section">
        <div className="we2-compare-inner">


          <motion.div
            className="mb-12 p-8 md:p-10 bg-emerald-50/70 rounded-2xl border border-emerald-100 text-center md:text-left"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-black text-emerald-950 mb-8 uppercase tracking-tight">
              LESS IS MORE to ACHIEVE MORE
            </h3>
            
            <div className="space-y-3 mb-10 border-l-4 border-emerald-500 pl-4 md:pl-6">
              <h4 className="text-xl md:text-2xl text-emerald-900 font-bold">
                LESS number of products with MORE focus
              </h4>
              <h4 className="text-xl md:text-2xl text-emerald-800 font-bold">
                LESS ingredients with higher concentration for MORE effect
              </h4>
              <h4 className="text-xl md:text-2xl text-emerald-700 font-bold">
                Each dose contains MORE with LESS
              </h4>
            </div>

            <div className="text-base tracking-wide md:text-lg text-emerald-900/80 space-y-4 max-w-4xl mx-auto md:mx-0 we2-desc-justified">
              <p className="font-semibold text-emerald-950 text-lg md:text-xl">
                Less volume of ingredients in concentrated form for more efficacy.
              </p>
              <p>
                Raw herbs contain bio-actives, Fibers, poly saccharides, water etc and may very often be adulterated with pollutants, dust and microbes.
              </p>
              <p>
                Herbal extracts contain the essential phytochemicals which are the primary therapeutic substances like alkaloids, terpenoids, glycosides and antioxidants. Further extracts also possess compounds such as tannins, saponins and phenolic components that often provide specific medicinal properties.
              </p>
              <p className="font-medium text-emerald-900">
                Products from Eucrasia contain only standardized extracts which could be equivalent to 5X or 10X of raw herbs.
              </p>
              <p>
                A Ten kg raw herb of Aswagandha may end up as 1 kg Aswagandha extract. Lesser volume with better absorption/action for better convenience of a dose and less side effects.
              </p>
            </div>
          </motion.div>

          <div className="we2-compare-grid">
            {/* Raw Herbs */}
            <motion.div
              className="we2-compare-card we2-compare-card--raw"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="we2-compare-card-top">
                <span className="we2-compare-emoji"><LeafIcon className="w-8 h-8" /></span>
                <div>
                  <div className="we2-compare-badge we2-compare-badge--raw">Conventional</div>
                  <h3 className="we2-compare-title">Raw Herbs</h3>
                </div>
              </div>
              <p className="we2-compare-desc">{rawVsExtract.raw.desc}</p>
              <ul className="we2-compare-list">
                {rawVsExtract.raw.points.map(p => (
                  <li key={p} className="we2-compare-item we2-compare-item--raw">
                    <span className="we2-compare-dot" />
                    {p}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* VS divider */}
            <div className="we2-compare-vs" aria-hidden="true">
              <div className="we2-vs-line" />
              <span className="we2-vs-label">VS</span>
              <div className="we2-vs-line" />
            </div>

            {/* Eucrasia Extracts */}
            <motion.div
              className="we2-compare-card we2-compare-card--extract"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="we2-compare-card-top">
                <span className="we2-compare-emoji"><FlaskIcon className="w-8 h-8" /></span>
                <div>
                  <div className="we2-compare-badge we2-compare-badge--extract">Eucrasia ✓</div>
                  <h3 className="we2-compare-title">Herbal Extracts</h3>
                </div>
              </div>
              <p className="we2-compare-desc">{rawVsExtract.extract.desc}</p>
              <ul className="we2-compare-list">
                {rawVsExtract.extract.points.map(p => (
                  <li key={p} className="we2-compare-item we2-compare-item--extract">
                    <span className="we2-compare-dot we2-compare-dot--green" />
                    {p}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ 5. EXTRACT BENEFITS — numbered cards ══ */}
      <section className="we2-benefits-section">
        <div className="we2-benefits-inner">
          <motion.div
            className="we2-benefits-top"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <div>
              <motion.span variants={fadeUp} className="we2-chip-light">Extract Advantage</motion.span>
              <motion.h2 variants={fadeUp} className="we2-benefits-heading">
                Why We Use<br />Standardized Extracts
              </motion.h2>
              <motion.p variants={fadeUp} className="we2-benefits-sub">
                Products from Eucrasia contain only standardized extracts, equivalent to 5× or 10× of raw herbs. Ten kg of raw Ashwagandha may end up as one kg of extract — compacted into caplets for better absorption, convenience, and fewer side effects.
              </motion.p>
            </div>
          </motion.div>

          <motion.div
            className="we2-benefits-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            {benefits.map((b) => (
              <motion.div key={b.num} className="we2-benefit-card" variants={fadeUp} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
                <span className="we2-benefit-num">{b.num}</span>
                <h3 className="we2-benefit-title">{b.title}</h3>
                <p className="we2-benefit-desc">{b.text}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ 6. FORMULATION PROCESS — circular journey ══ */}
      <section className="we2-process-section">
        <div className="we2-process-inner">
          <motion.div
            className="we2-process-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="we2-chip">Our Process</motion.span>
            <motion.h2 variants={fadeUp} className="we2-section-heading">
              The Eucrasia Standard: From Lab to Clinic
            </motion.h2>
            <motion.p variants={fadeUp} className="we2-section-sub">
              We adopt a very systematic and scientific method to formulate each caplet.
            </motion.p>
          </motion.div>

          <div className="we2-process-carousel-wrapper">
            <div 
              ref={processRef}
              className="we2-process-carousel"
              onScroll={(e) => {
                const scrollLeft = e.currentTarget.scrollLeft;
                const width = e.currentTarget.offsetWidth;
                const index = Math.round(scrollLeft / width);
                if (index !== activeProcess) setActiveProcess(index);
              }}
            >
              {processSteps.map((item, i) => (
                <motion.div
                  key={item.step}
                  className="we2-process-step"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07, duration: 0.5 }}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                >
                  <div className="we2-process-icon-wrap">
                    <span className="we2-process-icon">{item.icon}</span>
                    <span className="we2-process-num-badge">{item.step}</span>
                  </div>
                  <h4 className="we2-process-title">{item.title}</h4>
                  <p className="we2-process-desc">{item.desc}</p>
                </motion.div>
              ))}
            </div>

            {/* Carousel Dots */}
            <div className="we2-process-controls">
              <div className="we2-process-dots">
                {processSteps.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const container = processRef.current;
                      if (container) {
                        const width = container.offsetWidth;
                        container.scrollTo({ left: i * width, behavior: "smooth" });
                        setActiveProcess(i);
                      }
                    }}
                    className={`we2-process-dot ${activeProcess === i ? "active" : ""}`}
                    aria-label={`Go to step ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ══ 7. SCIENTIFIC APPROACH — dark split ══
      <section className="we2-science-section">
        <div className="we2-science-inner">
          <motion.div
            className="we2-science-text"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="we2-chip-light">Scientific Approach</motion.span>
            <motion.h2 variants={fadeUp} className="we2-science-heading">
              Bridging ancient wisdom with modern standards
            </motion.h2>
            <motion.p variants={fadeUp} className="we2-science-desc">
              Our scientific methodology bridges ancient Ayurvedic wisdom with modern pharmaceutical standards. We employ rigorous testing protocols at every stage — from raw material sourcing to the final formulation.
            </motion.p>
            <motion.ul variants={stagger} className="we2-science-list">
              {sciencePoints.map((item, i) => (
                <motion.li key={i} variants={fadeUp} className="we2-science-item">
                  <span className="we2-science-check">✓</span>
                  <div>
                    <span className="we2-science-title">{item.title}</span>
                    <span className="we2-science-subdesc"> — {item.desc}</span>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          <motion.div
            className="we2-science-img-wrap"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75 }}
          >
            <img
              src={scientificApproachImage}
              alt="Eucrasia scientific approach — herbal extract research"
              className="we2-science-img"
              loading="lazy"
              decoding="async"
            />
          </motion.div>
        </div>
      </section> */}

      {/* ══ 8. CTA ══ */}
      <footer className="we2-cta-section">
        <div className="we2-cta-inner">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="we2-cta-heading">Partner with Eucrasia</h3>
            <p className="we2-cta-sub">Connect with our clinical team for distribution and research collaborations.</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Link to="/contact" className="we2-cta-btn inline-flex items-center gap-2">Contact Us <ArrowRightIcon className="w-4 h-4" /></Link>
          </motion.div>
        </div>
      </footer>
    </main>
  );
};

export default WhyEucrasia;
