import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CheckIcon } from "../components/Icons";
import { updateSEO } from "../utils/seo";
import aboutStoryImage from "../assets/optimized/about.webp";
import aboutHeroImage from "../assets/optimized/about1.webp";
import sourcingImage from "../assets/optimized/sourcing.webp";
import extractingImage from "../assets/optimized/extracting.webp";
import clinicalImage from "../assets/optimized/clinical.webp";
import qualityImage from "../assets/optimized/quality.webp";
import researchImage from "../assets/optimized/research.webp";
import "./About.css";

const ABOUT_SEO = {
  title: "Our Story | Eucrasia",
  description:
    "Learn about Eucrasia's journey in blending ancient Ayurvedic wisdom with modern clinical research for premium pharmaceutical supplements.",
  keywords: "about eucrasia, ayurvedic research, clinical grade supplements, herbal pharma history",
};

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

const VALUES = [
  { label: "Clinical Integrity", desc: "Every formulation is validated by real-world practitioner feedback." },
  { label: "Botanical Purity", desc: "Sourced from pristine regions and tested for zero contaminants." },
  { label: "Ethical Legacy", desc: "Built on 47+ years of pharmaceutical expertise and patient-first values." },
  { label: "Global Vision", desc: "Advancing Ayurveda as a mainstream medical science for everyone." },
];

const PIPELINE = [
  { label: "Heritage", desc: "Drawing from 47+ years of manufacturing & marketing expertise.", image: sourcingImage },
  { label: "Innovation", desc: "Choosing the right herb in the right concentration for a disease.", image: extractingImage },
  { label: "Validation", desc: "Collaborating with Ayurvedic physicians to confirm measurable health outcomes.", image: clinicalImage },
  { label: "Impact", desc: "Delivering clinical-grade solutions that restore health and build lasting trust.", image: qualityImage },
];

const RESEARCH_AREAS = [
  "Immunity", "Metabolic Harmony", "Neurological Care", "Dermatological Health", "Digestive Wellness", "Stress Resilience",
];

const STANDARDS = [
  { title: "Heavy Metal Free", desc: "Rigorously tested for mercury, lead, and arsenic." },
  { title: "Physician Validated", desc: "Developed in consultation with 45+ Ayurvedic specialists." },
  { title: "Clinical Continuity", desc: "Ensuring batch-to-batch consistency for reliable patient care." },
];

const SCIENCE = [
  { title: "Precision Extraction", desc: "Isolating active compounds without degradation." },
  { title: "Clinical Validation", desc: "Formulations tested for efficacy in clinical settings." },
  { title: "Purity Assurance", desc: "Screened for heavy metals, pesticides, and microbial contaminants." },
];

const About = () => {
  useEffect(() => {
    const prevTitle = updateSEO(ABOUT_SEO, "/about");
    return () => { document.title = prevTitle; };
  }, []);

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const schemas = [
    { "@context": "https://schema.org", "@type": "Organization", name: "Eucrasia", description: "Ayurvedic pharmaceutical company specializing in evidence-based herbal extract formulations.", url: baseUrl, founder: { "@type": "Person", name: "Rambabu Vinjamuri" } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: ABOUT_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];

  return (
    <div className="eu-page ab">
      {schemas.map((s, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />)}

      <section className="eu-intro">
        <div className="eu-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="eu-breadcrumb">
              <li><Link to="/">Home</Link></li>
              <li><span aria-current="page">About Us</span></li>
            </ol>
          </nav>
          <div className="eu-intro__grid">
            <div>
              <p className="eu-kicker">47+ years of Pharmaceutical experience</p>
              <h1 className="eu-h1">Extracting the best from Ayurveda</h1>
              <p className="eu-lead">
                Founded on nearly five decades of varied expertise, Eucrasia bridges ancient Ayurved wisdom to present day
                requirements. Eucrasia endeavours to solve chronic health challenges.
              </p>
            </div>
            <figure className="eu-figure">
              <img src={aboutHeroImage} alt="Eucrasia — Ayurvedic herbal formulations laboratory" width="800" height="436" />
            </figure>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="eu-sec ab-story" aria-labelledby="ab-story">
        <div className="eu-wrap ab-story__grid">
          <figure className="eu-figure ab-story__fig">
            <img src={aboutStoryImage} alt="Eucrasia story — herbal extract formulations and botanical ingredients" loading="lazy" width="2880" height="1620" />
          </figure>
          <div>
            <h2 id="ab-story" className="eu-h2">Our story</h2>
            <p className="eu-lead">
              Eucrasia was founded by Shri Rambabu Vinjamuri, whose 47-year career in Pharmaceutical Marketing and
              production defines our standard for manufacturing discipline.
            </p>
            <p className="eu-body">
              We don't just create products; we engineer clinical solutions that prioritize ingredient strength and
              patient safety.
            </p>
            <p className="eu-body">
              Our journey began with a single mission: to provide Ayurvedic physicians with reliable, high-potency
              formulations that deliver predictable outcomes. Today, that mission continues through our commitment to
              heavy-metal-free, standardized extracts that address root causes without compromise.
            </p>
            <a href="#ab-vision" className="eu-link">Our Vision</a>
          </div>
        </div>
      </section>

      {/* Vision */}
      <section id="ab-vision" className="eu-sec eu-sec--forest" aria-labelledby="ab-vision-title">
        <div className="eu-wrap">
          <h2 id="ab-vision-title" className="eu-h2">Advancing Ayurveda</h2>
          <div className="ab-vision">
            <div>
              <h3 className="eu-h3">Our Goal</h3>
              <p className="eu-body">
                We endeavour to advance Ayurveda through scientific methods, research and technology, developing
                evidence-based solutions for acute and chronic diseases. Our goal is to help make Ayurveda a mainstream
                global system of medicine.
              </p>
            </div>
            <div>
              <h3 className="eu-h3">Philosophy</h3>
              <p className="eu-body">
                Ayurveda promotes balance of body, mind and soul through preventive care, customized treatments and
                lifestyle counselling. It rests on the three doshas—Vata, Pitta and Kapha—whose imbalance results in
                disease. Eucrasia products focus on root causes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pipeline */}
      <section className="eu-sec" aria-labelledby="ab-trust">
        <div className="eu-wrap">
          <div className="eu-sechead">
            <h2 id="ab-trust" className="eu-h2">How we build trust</h2>
          </div>
          <ol className="ab-pipeline">
            {PIPELINE.map((p, i) => (
              <li key={p.label}>
                <figure className="eu-figure ab-pipeline__fig"><img src={p.image} alt="" loading="lazy" /></figure>
                <span className="ab-pipeline__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="eu-h3">{p.label}</h3>
                <p className="eu-body">{p.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Science */}
      <section className="eu-sec eu-sec--mint" aria-labelledby="ab-science">
        <div className="eu-wrap ab-science">
          <div>
            <p className="eu-kicker">A Global Vision</p>
            <h2 id="ab-science" className="eu-h2">Redefining Ayurveda for the world</h2>
            <p className="eu-body">
              Our mission is to help make Ayurveda a mainstream global system of medicine. We do this by ensuring every
              formulation meets international standards of purity and reliability.
            </p>
            <dl className="ab-standards">
              {STANDARDS.map((s) => (
                <div key={s.title}>
                  <dt><CheckIcon className="eu-ico" />{s.title}</dt>
                  <dd>{s.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <figure className="eu-figure ab-science__fig">
              <img src={researchImage} alt="Eucrasia scientific approach — precision extraction, clinical validation, and purity assurance in herbal research" loading="lazy" width="1500" height="844" />
            </figure>
            <dl className="ab-points">
              {SCIENCE.map((s) => (
                <div key={s.title}><dt>{s.title}</dt><dd>{s.desc}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Research areas + values */}
      <section className="eu-sec" aria-labelledby="ab-domains">
        <div className="eu-wrap ab-domains">
          <div>
            <h2 id="ab-domains" className="eu-h2">Research domains we champion</h2>
            <ul className="ab-tags">{RESEARCH_AREAS.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
          <div>
            <h2 className="eu-h2">What we stand for</h2>
            <dl className="ab-values">
              {VALUES.map((v) => (
                <div key={v.label}><dt>{v.label}</dt><dd>{v.desc}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="eu-sec eu-sec--mint" aria-labelledby="ab-faq">
        <div className="eu-wrap ab-faqgrid">
          <div>
            <h2 id="ab-faq" className="eu-h2">Common questions</h2>
            <p className="eu-body">
              Everything you need to know about our clinical-grade methods, botanical sourcing, and evidence-driven
              philosophy.
            </p>
            <Link to="/why-eucrasia" className="eu-link">See Why Eucrasia</Link>
          </div>
          <div className="eu-faq">
            {ABOUT_FAQS.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="eu-cta" aria-label="Partner with Eucrasia">
        <div className="eu-wrap eu-cta__grid">
          <div>
            <p className="eu-cta__title">Partner with Eucrasia</p>
            <p className="eu-cta__sub">Connect with our clinical team for research collaborations.</p>
          </div>
          <div className="eu-cta__actions">
            <Link to="/contact" className="eu-btn eu-btn--light">Contact Us</Link>
            <Link to="/doctors" className="eu-btn eu-btn--line ab-cta-line">D2D range</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
