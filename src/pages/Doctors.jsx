import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { doctorProducts } from "../data/doctorProducts";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { updateSEO } from "../utils/seo";
import { CheckIcon, XIcon } from "../components/Icons";
import doctorHeroImage from "../assets/optimized/d2d3.png";
import practitionersImage from "../assets/optimized/ther-home.webp";
import "./Doctors.css";

const LIST_COLUMNS = "id, title, image, carouselImages, category, description, benefits, dosage, price, details, expandable, stock";

const DOCTORS_SEO = {
  title: "Practitioner Registry | Eucrasia",
  description:
    "Eucrasia D2D offers a specialized therapeutic index exclusively for registered Ayurvedic practitioners. Direct-from-lab supply for clinical excellence.",
  keywords:
    "ayurvedic clinic supply, practitioner exclusive, D2D therapeutic index, clinical grade ayurveda, B2B herbal pharma",
};

const D2D_FAQS = [
  {
    q: "How do I access the Eucrasia D2D Therapeutic Index?",
    a: "The therapeutic index is restricted to registered Ayurvedic physicians. You can browse the categories below to view formulations, but for full clinical documentation and bulk ordering, please register through our clinical partnership program.",
  },
  {
    q: "Why is the D2D range not available to the public?",
    a: "Our D2D formulations are high-concentration therapeutic agents designed for professional diagnosis and prescription. Selling these directly to patients would bypass the essential clinical oversight required for specialized Ayurvedic care.",
  },
  {
    q: "What are the benefits of direct clinic supply?",
    a: "By eliminating middlemen, we ensure that every batch delivered to your clinic is fresh from our lab, maintaining the integrity of our standardized extracts and providing better value for your practice.",
  },
];

const D2D_PROCESS = [
  { label: "Professional Registry", desc: "Clinicians register with valid credentials to ensure access is restricted to qualified professionals." },
  { label: "Therapeutic Browsing", desc: "Access our full range of 10x standardized formulations, segmented by therapeutic specialization." },
  { label: "Optimized Bulk Ordering", desc: "Seamless ordering through our clinical team with volume-based pricing for clinic operations." },
  { label: "Fresh Lab Delivery", desc: "Direct fulfillment to your clinic, ensuring the highest stability and potency of active extracts." },
];

const RULES = [
  { ok: false, text: "No online supply to Patients/Retailers/Distributors" },
  { ok: true, text: "Only Ayurved Doctors competent to dispense" },
  { ok: true, text: "Volume based discounts to Ayurved clinics" },
];

const STATS = [
  { value: "120+", label: "Clinic partnerships across India" },
  { value: "45+", label: "Doctor endorsements" },
  { value: "18", label: "Clinical studies completed" },
];

const mergeLocal = (rows) =>
  rows.map((db) => {
    const local = doctorProducts.find((p) => p.id === db.id);
    if (!local) return db;
    const dbImg = db.image && db.image.includes("supabase.co");
    const dbCarousel = db.carouselImages?.length > 0 && db.carouselImages[0].includes("supabase.co");
    return {
      ...local,
      ...db,
      image: dbImg ? db.image : local.image,
      carouselImages: dbCarousel ? db.carouselImages : local.carouselImages,
    };
  });

const cleanIndication = (text = "") => {
  const t = String(text).replace(/^Indications:\s*/i, "").trim();
  return t.length > 110 ? `${t.slice(0, 108).replace(/[\s,(]+\S*$/, "")}…` : t;
};

const Doctors = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const prevTitle = updateSEO(DOCTORS_SEO, "/doctors");
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { getWithSWR } = await import("../utils/fetchCache");
        const fetchFromDb = async () => {
          const { data, error } = await supabase.from("products").select(LIST_COLUMNS).eq("type", "doctor");
          if (error) throw error;
          return data?.length ? mergeLocal(data) : doctorProducts;
        };
        const initial = await getWithSWR("products:doctor:v7", fetchFromDb, (fresh) => { if (!cancelled) setProducts(fresh); });
        if (!cancelled && initial) setProducts(initial);
      } catch (err) {
        console.error("Error fetching doctor products:", err);
        if (!cancelled) setProducts(doctorProducts);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => {
    const counts = new Map();
    products.forEach((p) => { if (p.category) counts.set(p.category, (counts.get(p.category) || 0) + 1); });
    return [{ name: "All", count: products.length }, ...[...counts.entries()].map(([name, count]) => ({ name, count }))];
  }, [products]);

  const filtered = activeCategory === "All" ? products : products.filter((p) => p.category === activeCategory);

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: D2D_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "MedicalBusiness",
      name: "Eucrasia D2D",
      description: "Direct-to-Doctor supply of Ayurvedic therapeutic products.",
      url: typeof window !== "undefined" ? window.location.href : "",
    },
  ];

  return (
    <div className="eu-page d2">
      {schemas.map((s, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />)}

      {/* Intro */}
      <section className="eu-intro">
        <div className="eu-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="eu-breadcrumb">
              <li><Link to="/">Home</Link></li>
              <li><span aria-current="page">D2D</span></li>
            </ol>
          </nav>
          <div className="eu-intro__grid">
            <div>
              <p className="eu-kicker">D2D</p>
              <h1 className="eu-h1">Direct to Doctors</h1>
              <p className="eu-lead">Direct &amp; Exclusive supplies to Ayurved Doctors</p>
              <div className="d2-actions">
                <a href="#therapeutic-index" className="eu-btn eu-btn--solid">View Therapeutic Index</a>
                <Link to="/contact" className="eu-btn eu-btn--line">Bulk Orders</Link>
              </div>
            </div>
            <figure className="eu-figure">
              <img src={doctorHeroImage} alt="Eucrasia D2D — Therapeutic Ayurveda for practitioners" width="1200" height="486" />
            </figure>
          </div>
        </div>
      </section>

      {/* Model */}
      <section className="eu-sec eu-sec--forest" aria-labelledby="d2-model">
        <div className="eu-wrap d2-model">
          <div>
            <h2 id="d2-model" className="eu-h2">Exclusive supply to Ayurved Doctors only</h2>
            <p className="eu-body">
              Eucrasia’s D2D model supplies quality, result oriented products exclusively to Ayurved Doctors, ensuring
              direct supply and right dispensation to the patients.
            </p>
            <ul className="d2-rules">
              {RULES.map((r) => (
                <li key={r.text} className={r.ok ? "is-ok" : "is-no"}>
                  {r.ok ? <CheckIcon className="eu-ico" /> : <XIcon className="eu-ico" />}
                  <span>{r.text}</span>
                </li>
              ))}
            </ul>
            <ul className="d2-guides">
              <li>Review our Therapeutic Index to know about the products</li>
              <li>Read the Label to decide</li>
            </ul>
            <div className="d2-actions">
              <a href="tel:+919392485250" className="eu-btn eu-btn--light">Call to place orders</a>
              <Link to="/contact" className="eu-link">Contact our clinical team</Link>
            </div>
          </div>
          <div className="d2-stats">
            <dl>
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
            <p className="d2-disclaimer">
              <strong>Disclaimer.</strong> These products are not for sale to retailers/distributors/patients.
            </p>
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="therapeutic-index" className="eu-sec d2-range" aria-labelledby="d2-range-title">
        <div className="eu-wrap">
          <div className="eu-sechead eu-sechead--row">
            <div>
              <h2 id="d2-range-title" className="eu-h2">Therapeutic Index</h2>
              <p className="eu-body d2-range__sub">
                Our full range of 10x standardized formulations, segmented by therapeutic specialization.
              </p>
            </div>
            <Link to="/therapeutic-index" className="eu-link">Open the full Therapeutic Index</Link>
          </div>

          <div className="d2-filter" role="tablist" aria-label="Filter by therapeutic area">
            {categories.map((c) => (
              <button
                key={c.name}
                type="button"
                role="tab"
                aria-selected={activeCategory === c.name}
                className={`d2-filter__btn${activeCategory === c.name ? " is-active" : ""}`}
                onClick={() => setActiveCategory(c.name)}
              >
                {c.name}<span className="d2-filter__count">{c.count}</span>
              </button>
            ))}
          </div>

          {loading && products.length === 0 ? (
            <div className="d2-grid" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="d2-skel" />)}</div>
          ) : filtered.length === 0 ? (
            <p className="eu-body">No products listed for this category yet.</p>
          ) : (
            <ul className="d2-grid">
              {filtered.map((p) => (
                <li key={p.id}>
                  <Link to={`/doctors/${p.id}`} className="d2-card">
                    <span className="d2-card__img">
                      <img src={getOptimizedImageUrl(p.image, "card")} alt="" loading="lazy" decoding="async" />
                    </span>
                    {p.category && <span className="d2-card__cat">{p.category}</span>}
                    <span className="d2-card__title">{p.title}</span>
                    {p.description && <span className="d2-card__ind">{cleanIndication(p.description)}</span>}
                    {p.dosage && <span className="d2-card__dose">{p.dosage}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Process */}
      <section className="eu-sec eu-sec--mint" aria-labelledby="d2-process">
        <div className="eu-wrap d2-process">
          <div>
            <h2 id="d2-process" className="eu-h2">How D2D works</h2>
            <p className="eu-body">
              By eliminating middlemen, we ensure that every batch delivered to your clinic is fresh from our lab.
            </p>
            <figure className="eu-figure d2-process__fig">
              <img src={practitionersImage} alt="Therapeutic Ayurveda for practitioners" loading="lazy" width="1536" height="1024" />
            </figure>
          </div>
          <ol className="d2-steps">
            {D2D_PROCESS.map((s, i) => (
              <li key={s.label}>
                <span className="d2-steps__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="eu-h3">{s.label}</h3>
                  <p className="eu-body">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="eu-sec" aria-labelledby="d2-faq">
        <div className="eu-wrap d2-faqgrid">
          <div>
            <h2 id="d2-faq" className="eu-h2">Questions from practitioners</h2>
            <p className="eu-body">Can’t find what you need? Our clinical team will help.</p>
            <Link to="/contact" className="eu-link">Contact our clinical team</Link>
          </div>
          <div className="eu-faq">
            {D2D_FAQS.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="eu-cta" aria-label="Place an order">
        <div className="eu-wrap eu-cta__grid">
          <div>
            <p className="eu-cta__title">Ready to stock Eucrasia at your clinic?</p>
            <p className="eu-cta__sub">Volume based discounts to Ayurved clinics. Call or write to our clinical team.</p>
          </div>
          <div className="eu-cta__actions">
            <a href="tel:+919392485250" className="eu-btn eu-btn--light">Call +91 93924 85250</a>
            <a href="mailto:care@eucrasia.com?subject=D2D%20bulk%20order" className="eu-btn eu-btn--line d2-cta-line">Email us</a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Doctors;
