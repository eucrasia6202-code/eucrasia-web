import React, { useEffect, useRef, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { FlaskIcon, LeafIcon, HeartIcon, SustainableSourcingIcon, LabIcon, CartIcon, BookIcon, ArrowRightIcon, ShieldIcon, ZapIcon, BrainIcon, DropletIcon, GutIcon, CalmIcon } from "../components/Icons";
import aboutStoryImage from "../assets/optimized/about.webp";
import aboutHeroImage from "../assets/optimized/about1.webp";
import { updateSEO } from "../utils/seo";
import sourcingImage from "../assets/optimized/sourcing.webp";
import extractingImage from "../assets/optimized/extracting.webp";
import clinicalImage from "../assets/optimized/clinical.webp";
import qualityImage from "../assets/optimized/quality.webp";
import "./About.css";

// ── SEO ──────────────────────────────────────────────────────────────────────
// ── SEO ──────────────────────────────────────────────────────────────────────
const ABOUT_SEO = {
  title: "Our Story | Eucrasia",
  description: "Learn about Eucrasia's journey in blending ancient Ayurvedic wisdom with modern clinical research for premium pharmaceutical supplements.",
  keywords: "about eucrasia, ayurvedic research, clinical grade supplements, herbal pharma history",
};

// ── DATA ──────────────────────────────────────────────────────────────────────
const ABOUT_FAQS = [
  {
    q: "What defines Eucrasia's research philosophy?",
    a: "We believe in 'Clinical Outcomes First.' Our research doesn't just look at tradition; it validates it through modern stability testing, precision extraction, and feedback from a network of over 120 partner clinics.",
  },
  {
    q: "How does Eucrasia support Ayurvedic practitioners?",
    a: "Through our D2D (Direct to Doctor) program, we provide practitioners with exclusive therapeutic formulations that are standardized for predictable results, eliminating the variability often found in raw herb sourcing.",
  },
  {
    q: "Is Eucrasia a global brand?",
    a: "While our roots are deep in Indian pharmaceutical tradition, our mission is to make Ayurveda a mainstream, globally recognized medical system by adhering to international standards of purity and clinical integrity.",
  },
];

const values = [
  { label: "Clinical Integrity", Icon: FlaskIcon, desc: "Every formulation is validated by real-world practitioner feedback." },
  { label: "Botanical Purity", Icon: LeafIcon, desc: "Sourced from pristine regions and tested for zero contaminants." },
  { label: "Ethical Legacy", Icon: HeartIcon, desc: "Built on 46+ years of pharmaceutical expertise and patient-first values." },
  { label: "Global Vision", Icon: SustainableSourcingIcon, desc: "Advancing Ayurveda as a mainstream medical science for everyone." },
];

const pipeline = [
  { step: "01", label: "Heritage", desc: "Drawing from 46 years of manufacturing & marketing expertise." },
  { step: "02", label: "Innovation", desc: "Choosing the right herb in the right concentration for a disease." },
  { step: "03", label: "Validation", desc: "Collaborating with Ayurvedic physicians to confirm measurable health outcomes." },
  { step: "04", label: "Impact", desc: "Delivering clinical-grade solutions that restore health and build lasting trust." },
];

const researchAreas = [
  { label: "Immunity", Icon: ShieldIcon },
  { label: "Metabolic Harmony", Icon: ZapIcon },
  { label: "Neurological Care", Icon: BrainIcon },
  { label: "Dermatological Health", Icon: DropletIcon },
  { label: "Digestive Wellness", Icon: GutIcon },
  { label: "Stress Resilience", Icon: CalmIcon },
];

const scientificPoints = [
  { title: "Precision Extraction", desc: "Isolating active compounds without degradation." },
  { title: "Clinical Validation", desc: "Formulations tested for efficacy in clinical settings." },
  { title: "Purity Assurance", desc: "Screened for heavy metals, pesticides, and microbial contaminants." },
];

const pipelineImages = [sourcingImage, extractingImage, clinicalImage, qualityImage];

// ── ANIMATION HELPERS ────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

// ── COMPONENT ────────────────────────────────────────────────────────────────
const About = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const [activeValue, setActiveValue] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const valuesRef = useRef(null);
  const pipelineRef = useRef(null);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    const prevTitle = updateSEO(ABOUT_SEO, "/about");
    return () => { document.title = prevTitle; };
  }, []);

  const orgSchema = {
    "@context": "https://schema.org", "@type": "Organization", name: "Eucrasia",
    description: "Ayurvedic pharmaceutical company specializing in evidence-based herbal extract formulations.",
    url: typeof window !== "undefined" ? window.location.origin : "",
  };
  const medSchema = {
    "@context": "https://schema.org", "@type": "MedicalOrganization", name: "Eucrasia",
    description: "Evidence-based Ayurvedic pharmaceutical company. Herbal extract formulations for clinical use.",
    url: typeof window !== "undefined" ? window.location.origin : "",
  };
  const faqSchema = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: ABOUT_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <main className="ab2-page" role="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(medSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <h1 className="sr-only">Eucrasia — Ayurvedic Pharmaceutical Company | Evidence-Based Herbal Extract Formulations &amp; Ayurvedic Research</h1>

      {/* ══ 1. FULL-BLEED EDITORIAL HERO ══ */}
      <header ref={heroRef} className="ab2-hero" aria-label="About Eucrasia hero">
        <motion.div className="ab2-hero-bg" style={{ y: heroY, opacity: heroOpacity }}>
          <img
            src={aboutHeroImage}
            alt="Eucrasia — Ayurvedic herbal formulations laboratory"
            className="ab2-hero-bg-img"
            loading="lazy"
            decoding="async"
          />
        </motion.div>
        <div className="ab2-hero-overlay" aria-hidden="true" />
        <div className="ab2-hero-inner">
          <motion.div
            className="ab2-hero-content"
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="ab2-hero-eyebrow">46+ years of Pharmaceutical experience</span>
            <h2 className="ab2-hero-title font-serif">
              Extracting the best from<br />Ayurveda
            </h2>
            <p className="ab2-hero-desc">
              Founded on nearly five decades of varied expertise, Eucrasia bridges ancient Ayurved wisdom to present day requirements. Eucrasia endeavours to solve chronic health challenges.
            </p>

          </motion.div>
        </div>

        {/* Scroll hint */}
        <div className="ab2-hero-scroll" aria-hidden="true">
          <span className="ab2-scroll-line" />
          <span className="ab2-scroll-text">scroll</span>
        </div>
      </header>

      {/* ══ 2. STORY SECTION — asymmetric split ══ */}
      <section id="our-story" className="ab2-story-section">
        <div className="ab2-story-inner">
          {/* Image: left, oversized, bleeds slightly */}
          <motion.div
            className="ab2-story-img-wrap"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
          >
            <img
              src={aboutStoryImage}
              alt="Eucrasia story — herbal extract formulations and botanical ingredients"
              className="ab2-story-img"
              loading="lazy"
              decoding="async"
            />
            <div className="ab2-story-img-badge">
              <span className="ab2-story-badge-year">2016</span>
              <span className="ab2-story-badge-label">Founded</span>
            </div>
          </motion.div>

          {/* Text: right */}
          <motion.div
            className="ab2-story-text"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="chip-pill">Our Heritage</motion.span>
            <h2 variants={fadeUp} className="ab2-story-heading font-serif">
              Built on decades of<br /> Experience.
            </h2>
            <motion.p variants={fadeUp} className="ab2-story-para">
              Eucrasia was founded by Shri Rambabu Vinjamuri, whose 46-year career in Pharmaceutical Marketing and production defines our standard for manufacturing discipline. We don't just create products; we engineer clinical solutions that prioritize ingredient strength and patient safety.
            </motion.p>
            <motion.p variants={fadeUp} className="ab2-story-para">
              Our journey began with a single mission: to provide Ayurvedic physicians with reliable, high-potency formulations that deliver predictable outcomes. Today, that mission continues through our commitment to heavy-metal-free, standardized extracts that address root causes without compromise.
            </motion.p>
            <motion.div variants={fadeUp} className="ab2-story-cta-row">
              <button
                onClick={() => document.getElementById("ab2-vision").scrollIntoView({ behavior: "smooth" })}
                className="ab2-story-btn inline-flex items-center gap-2"
              >
                Our Vision <ArrowRightIcon className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ══ 3. VISION & PHILOSOPHY — dark band ══ */}
      <section id="ab2-vision" className="ab2-vision-section">
        <div className="ab2-vision-inner">
          <motion.div
            className="ab2-vision-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="ab2-chip-light">One Vision</motion.span>
            <motion.h2 variants={fadeUp} className="ab2-vision-heading">Advancing Ayurveda</motion.h2>
          </motion.div>

          <motion.div
            className="ab2-vision-cards"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="ab2-vision-card">
              <div className="ab2-vision-card-num">01</div>
              <h3 className="ab2-vision-card-title">Our Goal</h3>
              <p className="ab2-vision-card-desc">
                We endeavour to advance Ayurveda through scientific methods, research and technology, developing evidence-based solutions for acute and chronic diseases. Our goal is to help make Ayurveda a mainstream global system of medicine.
              </p>
            </motion.div>
            <motion.div variants={fadeUp} className="ab2-vision-card">
              <div className="ab2-vision-card-num">02</div>
              <h3 className="ab2-vision-card-title">Philosophy</h3>
              <p className="ab2-vision-card-desc">
                Ayurveda promotes balance of body, mind and soul through preventive care, customized treatments and lifestyle counselling. It rests on the three doshas—Vata, Pitta and Kapha—whose imbalance results in disease. Eucrasia products focus on root causes.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ══ 5. R&D PIPELINE — stepped process ══ */}
      <section className="ab2-pipeline-section">
        <div className="ab2-pipeline-inner">
          <motion.div
            className="ab2-pipeline-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="chip-pill">Heritage in Motion</motion.span>
            <motion.h2 variants={fadeUp} className="ab2-pipeline-heading">
              How we build trust
            </motion.h2>
          </motion.div>

          <div className="ab2-pipeline-carousel-wrapper">
            <div 
              ref={pipelineRef}
              className="ab2-pipeline-steps"
              onScroll={(e) => {
                const scrollLeft = e.currentTarget.scrollLeft;
                const width = e.currentTarget.offsetWidth;
                const index = Math.round(scrollLeft / width);
                if (index !== activeStep) setActiveStep(index);
              }}
            >
              {pipeline.map((item, i) => (
                <motion.div
                  key={item.step}
                  className="ab2-pipeline-step"
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: i * 0.12, duration: 0.6 }}
                  whileHover={{ y: -6, transition: { duration: 0.25 } }}
                >
                  <div className="ab2-pipeline-step-img">
                    <img
                      src={pipelineImages[i]}
                      alt={`R&D step: ${item.label}`}
                      className="ab2-pipeline-img"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => { e.target.src = "https://placehold.co/200x200?text=Step"; }}
                    />
                    <div className="ab2-pipeline-step-overlay" />
                  </div>
                  <div className="ab2-pipeline-step-num">{item.step}</div>
                  <h3 className="ab2-pipeline-step-label">{item.label}</h3>
                  <p className="ab2-pipeline-step-desc">{item.desc}</p>
                  {i < pipeline.length - 1 && (
                    <div className="ab2-pipeline-arrow" aria-hidden="true">
                      <ArrowRightIcon className="w-4 h-4" />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Pipeline Dots */}
            <div className="ab2-pipeline-controls">
              <div className="ab2-pipeline-dots">
                {pipeline.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const container = pipelineRef.current;
                      if (container) {
                        const width = container.offsetWidth;
                        container.scrollTo({ left: i * width, behavior: "smooth" });
                        setActiveStep(i);
                      }
                    }}
                    className={`ab2-pipeline-dot ${activeStep === i ? "active" : ""}`}
                    aria-label={`Go to step ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ 6. SCIENTIFIC APPROACH — full-width feature ══ */}
      <section className="ab2-science-section">
        <div className="ab2-science-inner">
          <motion.div
            className="ab2-science-text"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="ab2-chip-light">A Global Vision</motion.span>
            <motion.h2 variants={fadeUp} className="ab2-science-heading">
              Redefining Ayurveda for the world
            </motion.h2>
            <motion.p variants={fadeUp} className="ab2-science-desc">
              Our mission is to help make Ayurveda a mainstream global system of medicine. We do this by ensuring every formulation meets international standards of purity and reliability.
            </motion.p>
            <motion.ul variants={stagger} className="ab2-science-list">
              <motion.li variants={fadeUp} className="ab2-science-list-item">
                <div className="ab2-science-list-icon">✓</div>
                <div>
                  <span className="ab2-science-list-title">Heavy Metal Free</span>
                  <span className="ab2-science-list-desc"> — Rigorously tested for mercury, lead, and arsenic.</span>
                </div>
              </motion.li>
              <motion.li variants={fadeUp} className="ab2-science-list-item">
                <div className="ab2-science-list-icon">✓</div>
                <div>
                  <span className="ab2-science-list-title">Physician Validated</span>
                  <span className="ab2-science-list-desc"> — Developed in consultation with 45+ Ayurvedic specialists.</span>
                </div>
              </motion.li>
              <motion.li variants={fadeUp} className="ab2-science-list-item">
                <div className="ab2-science-list-icon">✓</div>
                <div>
                  <span className="ab2-science-list-title">Clinical Continuity</span>
                  <span className="ab2-science-list-desc"> — Ensuring batch-to-batch consistency for reliable patient care.</span>
                </div>
              </motion.li>
            </motion.ul>
          </motion.div>

          <motion.div
            className="ab2-science-img-wrap"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75 }}
          >
            <img
              src={clinicalImage}
              alt="Eucrasia scientific approach — precision extraction, clinical validation, and purity assurance in herbal research"
              className="ab2-science-img"
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.target.src = aboutHeroImage;
              }}
            />
          </motion.div>
        </div>
      </section>

      {/* ══ 7. RESEARCH AREAS — hexagonal bubble grid ══ */}
      <section className="ab2-research-section">
        <div className="ab2-research-inner">
          <motion.div
            className="ab2-research-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="chip-pill">Focus Areas</motion.span>
            <motion.h2 variants={fadeUp} className="ab2-research-heading">
              Research domains we champion
            </motion.h2>
          </motion.div>
          <motion.div
            className="ab2-research-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            {researchAreas.map((area, i) => (
              <motion.div
                key={area.label}
                className="ab2-research-bubble"
                variants={fadeUp}
                whileHover={{ scale: 1.06, transition: { duration: 0.2 } }}
              >
                <span className="ab2-research-icon"><area.Icon className="w-6 h-6" /></span>
                <span className="ab2-research-label">{area.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ 8. VALUES — large icon cards ══ */}
      <section className="ab2-values-section">
        <div className="ab2-values-inner">
          <motion.div
            className="ab2-values-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="chip-pill">Our Values</motion.span>
            <motion.h2 variants={fadeUp} className="ab2-values-heading">
              What we stand for
            </motion.h2>
          </motion.div>
          <div className="ab2-values-carousel-wrapper">
            <motion.div
              ref={valuesRef}
              className="ab2-values-carousel"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={stagger}
              onScroll={(e) => {
                const scrollLeft = e.currentTarget.scrollLeft;
                const width = e.currentTarget.offsetWidth;
                const index = Math.round(scrollLeft / width);
                if (index !== activeValue) setActiveValue(index);
              }}
            >
              {values.map((val, i) => (
                <motion.div
                  key={val.label}
                  className="ab2-value-card"
                  variants={fadeUp}
                  whileHover={{ y: -6, transition: { duration: 0.25 } }}
                >
                  <div className="ab2-value-icon text-emerald-600">
                    <val.Icon className="w-8 h-8" />
                  </div>
                  <h3 className="ab2-value-title">{val.label}</h3>
                  <p className="ab2-value-desc">{val.desc}</p>
                </motion.div>
              ))}
            </motion.div>
            
            {/* Carousel Controls */}
            <div className="ab2-values-controls">
              <div className="ab2-values-dots">
                {values.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const container = valuesRef.current;
                      if (container) {
                        const width = container.offsetWidth;
                        container.scrollTo({ left: i * width, behavior: "smooth" });
                        setActiveValue(i);
                      }
                    }}
                    className={`ab2-values-dot ${activeValue === i ? "active" : ""}`}
                    aria-label={`Go to value ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ 9. FAQ — split layout ══ */}
      <section className="ab2-faq-section" aria-labelledby="about-faq">
        <div className="ab2-faq-inner">
          <div className="ab2-faq-left">
            <span className="chip-pill">FAQ</span>
            <h2 id="about-faq" className="ab2-faq-heading">
              Ayurvedic Research,<br />Herbal Extracts &amp; Safety
            </h2>
            <p className="ab2-faq-sub">
              Everything you need to know about our clinical-grade methods, botanical sourcing, and evidence-driven philosophy.
            </p>
            <Link to="/why-eucrasia" className="ab2-faq-cta inline-flex items-center gap-2">
              Why Eucrasia <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
          <div className="ab2-faq-right">
            {ABOUT_FAQS.map((faq, i) => (
              <div key={i} className={`ab2-faq-item ${openFaq === i ? "ab2-faq-item--open" : ""}`}>
                <button
                  type="button"
                  className="ab2-faq-question"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                >
                  <span className="ab2-faq-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ab2-faq-q-text">{faq.q}</span>
                  <span className={`ab2-faq-chevron ${openFaq === i ? "ab2-faq-chevron--open" : ""}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>
                <div className={`ab2-faq-answer ${openFaq === i ? "ab2-faq-answer--open" : ""}`}>
                  <div className="ab2-faq-answer-inner">{faq.a}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 10. EXPLORE & CTA ══ */}
      <section className="ab2-explore-section">
        <div className="ab2-explore-inner">
          <motion.h2
            className="ab2-explore-heading"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            Explore More
          </motion.h2>
          <div className="ab2-explore-links">
            {[
              { to: "/doctors", Icon: LabIcon, label: "D2D", sub: "Direcct To Doctors" },
              { to: "/combo-packs", Icon: CartIcon, label: "Combo Packs", sub: "Daily wellness" },
              { to: "/blogs", Icon: BookIcon, label: "Blogs", sub: "Herbal research & insights" },
            ].map((link) => (
              <Link key={link.to} to={link.to} className="ab2-explore-card">
                <span className="ab2-explore-icon"><link.Icon className="w-6 h-6" /></span>
                <span className="ab2-explore-label">{link.label}</span>
                <span className="ab2-explore-sub">{link.sub}</span>
                <span className="ab2-explore-arrow"><ArrowRightIcon className="w-4 h-4" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="ab2-cta-section">
        <div className="ab2-cta-inner">
          <div className="ab2-cta-text">
            <h3 className="ab2-cta-heading">Partner with Eucrasia</h3>
            <p className="ab2-cta-sub">Connect with our clinical team for research collaborations.</p>
          </div>
          <NavLink to="/contact" className="ab2-cta-btn inline-flex items-center gap-2">
            Contact Us <ArrowRightIcon className="w-4 h-4" />
          </NavLink>
        </div>
      </footer>
    </main>
  );
};

export default About;
