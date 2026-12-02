import { useEffect } from "react";
import { Link } from "react-router-dom";
import { updateSEO } from "../utils/seo";
import { CheckIcon, XIcon } from "../components/Icons";
import aboutHeroImage from "../assets/optimized/about hero.webp";
import scientificApproachImage from "../assets/optimized/research.webp";
import naturalExtractImage from "../assets/optimized/natural extract.webp";
import "./WhyEucrasia.css";

const WHY_SEO = {
  title: "Why Eucrasia | Clinical Potency",
  description:
    "Discover why Eucrasia is the choice for practitioners seeking 10x standardized Ayurvedic extracts with clinical potency.",
  keywords: "standardized ayurvedic extracts, 10x herbal extract, clinical potency ayurveda, why eucrasia",
};

const PHILOSOPHY = [
  { title: "Specialization over Volume", desc: "We focus on doing a few things exceptionally well, ensuring every Eucrasia caplet is the gold standard in its category." },
  { title: "Concentration over Filler", desc: "By isolating active phytochemicals, we deliver higher therapeutic impact with smaller, easier-to-swallow doses." },
  { title: "Reliability over Luck", desc: "Standardization removes the guesswork of raw herbs. Every batch delivers the exact same potency, every time." },
];

const LESS_IS_MORE = [
  "LESS number of products with MORE focus",
  "LESS ingredients with higher concentration for MORE effect",
  "Each dose contains MORE with LESS",
];

const COMPARE = {
  raw: {
    label: "Raw Herbs",
    points: ["Unpredictable Potency", "Industrial Pollutants", "High Volume Dosage", "Low Bioavailability"],
    desc: "Raw herbs contain non-essential fibers and potential contaminants that dilute efficacy and slow down absorption.",
  },
  extract: {
    label: "Herbal Extracts",
    points: ["Standardized Actives", "10x Concentration", "Rapid Systemic Entry", "Clinical Purity"],
    desc: "Our extracts concentrate the essential alkaloids and antioxidants, delivering precisely what the body needs for rapid restoration.",
  },
};

const BENEFITS = [
  { title: "Maximized Potency", text: "Extracts contain phytochemicals in a concentrated form which increases potency." },
  { title: "Predictable Outcomes", text: "Standardized extracts ensure a consistent level of specific active compounds leading to reliable, precise and predictable outcomes." },
  { title: "Improved Absorption", text: "Modern extraction techniques improve solubility and absorption rates of active ingredients in body." },
  { title: "Reduced Side Effects", text: "Extracts used are designed to isolate beneficial compounds and remove potentially unwanted phytochemicals, leading to reduced side effects." },
  { title: "Longer Shelf Life", text: "Extracts offer stability and longer shelf life." },
];

const PROCESS = [
  { title: "Market Survey", desc: "Market survey for the need of a product." },
  { title: "Identify Drawbacks", desc: "Drawbacks of existing brands in market." },
  { title: "Physician Consultation", desc: "Discuss with the large clientele of Ayurvedic Physicians." },
  { title: "Dravya Guna Study", desc: "Dig deep into the Dravya guna of each suitable herb." },
  { title: "Small Batch Mfg", desc: "Decide the dosage form and manufacture in small batches." },
  { title: "Clinical Trials", desc: "Widely distribute dosage packs of product to Vaidyas for clinical trials." },
  { title: "Feedback & Refinement", desc: "Garner feedback and modify if required." },
  { title: "Stability Testing", desc: "Conduct stability and shelf-life tests." },
  { title: "Ayush Licence & Mfg", desc: "Procure Ayush licence and manufacture in larger batches." },
  { title: "Market Release", desc: "Stringent Quality control followed by release into market." },
];

const SCIENCE = [
  { title: "Precision Extraction", desc: "Isolating active compounds without degradation." },
  { title: "Clinical Validation", desc: "Formulations tested for efficacy in clinical settings." },
  { title: "Purity Assurance", desc: "Screened for heavy metals, pesticides, and microbial contaminants." },
];

const WhyEucrasia = () => {
  useEffect(() => {
    const prevTitle = updateSEO(WHY_SEO, "/why-eucrasia");
    return () => { document.title = prevTitle; };
  }, []);

  return (
    <div className="eu-page we">
      <section className="eu-intro">
        <div className="eu-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="eu-breadcrumb">
              <li><Link to="/">Home</Link></li>
              <li><span aria-current="page">Why Eucrasia</span></li>
            </ol>
          </nav>
          <div className="eu-intro__grid">
            <div>
              <p className="eu-kicker">Ayurvedic Excellence</p>
              <h1 className="eu-h1">Precision of Extracts</h1>
              <p className="eu-lead">
                At Eucrasia, we believe in the precise results of Extracts and not generalized outcomes of crude herbs.
              </p>
              <div className="we-actions">
                <Link to="/combo-packs" className="eu-btn eu-btn--solid">Explore Caplets &amp; Combo packs</Link>
                <Link to="/contact" className="eu-btn eu-btn--line">Contact Us</Link>
              </div>
            </div>
            <figure className="eu-figure">
              <img src={aboutHeroImage} alt="Why Eucrasia — Ayurvedic excellence and standardized herbal extracts" width="800" height="446" />
            </figure>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="eu-sec eu-sec--forest" aria-labelledby="we-phil">
        <div className="eu-wrap">
          <p className="eu-kicker we-kicker-light">Our Philosophy</p>
          <h2 id="we-phil" className="eu-h2">Precise Results</h2>
          <dl className="we-phil">
            {PHILOSOPHY.map((p) => (
              <div key={p.title}><dt>{p.title}</dt><dd>{p.desc}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      {/* Less is more */}
      <section className="eu-sec" aria-labelledby="we-less">
        <div className="eu-wrap we-less">
          <div>
            <h2 id="we-less" className="eu-h2">Less is more to achieve more</h2>
            <ul className="we-less__list">{LESS_IS_MORE.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="eu-lead">Less volume of ingredients in concentrated form for more efficacy.</p>
            <p className="eu-body">
              Raw herbs contain bio-actives, Fibers, poly saccharides, water etc and may very often be adulterated with
              pollutants, dust and microbes.
            </p>
            <p className="eu-body">
              Herbal extracts contain the essential phytochemicals which are the primary therapeutic substances like
              alkaloids, terpenoids, glycosides and antioxidants. Further extracts also possess compounds such as tannins,
              saponins and phenolic components that often provide specific medicinal properties.
            </p>
            <p className="eu-body we-strong">
              Products from Eucrasia contain only standardized extracts which could be equivalent to 5X or 10X of raw
              herbs. A Ten kg raw herb of Aswagandha may end up as 1 kg Aswagandha extract. Lesser volume with better
              absorption/action for better convenience of a dose and less side effects.
            </p>
          </div>
          <figure className="eu-figure we-less__fig">
            <img src={naturalExtractImage} alt="Botanicals and standardized herbal extract" loading="lazy" width="1500" height="1500" />
          </figure>
        </div>
      </section>

      {/* Compare */}
      <section className="eu-sec eu-sec--mint" aria-labelledby="we-compare">
        <div className="eu-wrap">
          <div className="eu-sechead">
            <h2 id="we-compare" className="eu-h2">Raw herbs vs herbal extracts</h2>
          </div>
          <div className="we-compare">
            {[COMPARE.raw, COMPARE.extract].map((c, i) => (
              <div key={c.label} className={`we-compare__col${i === 1 ? " is-extract" : ""}`}>
                <h3 className="eu-h3">{c.label}</h3>
                <ul>
                  {c.points.map((pt) => (
                    <li key={pt}>{i === 1 ? <CheckIcon className="eu-ico" /> : <XIcon className="eu-ico we-x" />}{pt}</li>
                  ))}
                </ul>
                <p className="eu-body">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="eu-sec" aria-labelledby="we-benefits">
        <div className="eu-wrap">
          <div className="we-ben__head">
            <h2 id="we-benefits" className="eu-h2">Why we use standardized extracts</h2>
            <p className="eu-body">
              Products from Eucrasia contain only standardized extracts, equivalent to 5× or 10× of raw herbs. Ten kg of
              raw Ashwagandha may end up as one kg of extract — compacted into caplets for better absorption,
              convenience, and fewer side effects.
            </p>
          </div>
          <dl className="we-ben">
            {BENEFITS.map((b) => (
              <div key={b.title}><dt>{b.title}</dt><dd>{b.text}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      {/* Process */}
      <section className="eu-sec eu-sec--mint" aria-labelledby="we-process">
        <div className="eu-wrap">
          <div className="eu-sechead">
            <h2 id="we-process" className="eu-h2">The Eucrasia Standard: From Lab to Clinic</h2>
            <p className="eu-body">We adopt a very systematic and scientific method to formulate each caplet.</p>
          </div>
          <ol className="we-steps">
            {PROCESS.map((s, i) => (
              <li key={s.title}>
                <span className="we-steps__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="we-steps__title">{s.title}</h3>
                <p className="we-steps__desc">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Science */}
      <section className="eu-sec" aria-labelledby="we-science">
        <div className="eu-wrap eu-split">
          <figure className="eu-figure we-sci__fig">
            <img src={scientificApproachImage} alt="Eucrasia scientific approach — herbal extract research" loading="lazy" width="1500" height="844" />
          </figure>
          <div>
            <h2 id="we-science" className="eu-h2">Bridging ancient wisdom with modern standards</h2>
            <p className="eu-body">
              Our scientific methodology bridges ancient Ayurvedic wisdom with modern pharmaceutical standards. We employ
              rigorous testing protocols at every stage — from raw material sourcing to the final formulation.
            </p>
            <ul className="eu-checklist">
              {SCIENCE.map((s) => (
                <li key={s.title}><CheckIcon className="eu-ico" /><span><strong>{s.title}.</strong> {s.desc}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="eu-cta" aria-label="Partner with Eucrasia">
        <div className="eu-wrap eu-cta__grid">
          <div>
            <p className="eu-cta__title">Partner with Eucrasia</p>
            <p className="eu-cta__sub">Connect with our clinical team for distribution and research collaborations.</p>
          </div>
          <div className="eu-cta__actions">
            <Link to="/contact" className="eu-btn eu-btn--light">Contact Us</Link>
            <Link to="/combo-packs" className="eu-btn eu-btn--line we-cta-line">Shop combo packs</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default WhyEucrasia;
