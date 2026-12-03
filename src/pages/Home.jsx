import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { updateSEO } from "../utils/seo";
import { supabase } from "../supabaseClient";
import { useCart } from "../context/CartContext";
import { kits as localKits, withLocalKitImages } from "../data/kits";
import { displayPrice } from "../utils/priceUtils";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { HOME_FAQS } from "../data/faqs";
import { CheckIcon, StarIcon } from "../components/Icons";
import HomeHero from "./home/HomeHero";
import "./HomeV2.css";

import naturalExtractImage from "../assets/optimized/natural extract.webp";
import practitionersImage from "../assets/optimized/ther-home.webp";
import researchImage from "../assets/optimized/research.webp";
import ctaImage from "../assets/optimized/g.webp";
import imgBone from "../assets/optimized/bone and joint.webp";
import imgStress from "../assets/optimized/Stress & Anxiety.webp";
import imgAntibiotic from "../assets/optimized/Herbal Antibiotic.webp";
import imgHemorrhoids from "../assets/optimized/Hemorrhoids.webp";
import imgGastro from "../assets/optimized/Gastro.webp";
import imgDiabetes from "../assets/optimized/Diabetes.webp";
import imgLiver from "../assets/optimized/Liver.webp";
import imgReproductive from "../assets/optimized/Reproductive System.webp";
import imgVascular from "../assets/optimized/Vascular System.webp";

/* ------------------------------------------------------------------
   Content — all copy below already exists on eucrasia.in
   (Home, Why Eucrasia, About, D2D pages, product data).
------------------------------------------------------------------- */

const HOME_SEO = {
  title: "Eucrasia | Premium Ayurvedic Wellness",
  description:
    "Experience Eucrasia - Premium ayurvedic wellness, herbal supplements & doctor-trusted clinical formulations in India. Clinical grade pharma for holistic well-being.",
  keywords: "ayurvedic wellness, clinical herbal supplements, premium ayurveda india, botanical extracts",
};

const CREDENTIALS = [
  { value: "47+", label: "Years of pharmaceutical expertise" },
  { value: "250+", label: "Clinic Partnerships" },
  { value: "415+", label: "Physician Endorsements" },
  { value: "18", label: "Validated Studies" },
];

const ASSURANCES = [
  "10x Concentrated Standardized Extracts",
  "Purity Guaranteed, Heavy Metal Tested",
  "Doctor-Trusted Formulations",
  "Evidence-Led Ayurvedic Pharma",
];

const RAW_VS_EXTRACT = [
  { raw: "Unpredictable Potency", extract: "Standardized Actives" },
  { raw: "Industrial Pollutants", extract: "Clinical Purity" },
  { raw: "High Volume Dosage", extract: "10x Concentration" },
  { raw: "Low Bioavailability", extract: "Rapid Systemic Entry" },
];

const EXTRACT_BENEFITS = [
  { title: "Maximized Potency", text: "Extracts contain phytochemicals in a concentrated form which increases potency." },
  { title: "Predictable Outcomes", text: "Standardized extracts ensure a consistent level of specific active compounds leading to reliable, precise and predictable outcomes." },
  { title: "Improved Absorption", text: "Modern extraction techniques improve solubility and absorption rates of active ingredients in body." },
  { title: "Reduced Side Effects", text: "Extracts used are designed to isolate beneficial compounds and remove potentially unwanted phytochemicals, leading to reduced side effects." },
  { title: "Longer Shelf Life", text: "Extracts offer stability and longer shelf life." },
];

// Therapeutic areas (same names + images as the D2D page)
const AREAS = [
  { name: "Bone & Joint", image: imgBone, match: ["bone & joint"] },
  { name: "Stress & Anxiety", image: imgStress, match: ["stress & anxiety", "insomnia"] },
  { name: "Herbal Antibiotic", image: imgAntibiotic, match: ["herbal antibiotic"] },
  { name: "Gastro", image: imgGastro, match: ["gastro"] },
  { name: "Liver", image: imgLiver, match: ["liver"] },
  { name: "Diabetes", image: imgDiabetes, match: ["diabetes"] },
  { name: "Vascular", image: imgVascular, match: ["vascular", "circulation"] },
  { name: "Hemorrhoids", image: imgHemorrhoids, match: ["hemorrhoids"] },
  { name: "Reproductive", image: imgReproductive, match: ["reproductive"] },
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

const D2D_STEPS = [
  { title: "Professional Registry", desc: "Clinicians register with valid credentials to ensure access is restricted to qualified professionals." },
  { title: "Therapeutic Browsing", desc: "Access our full range of 10x standardized formulations, segmented by therapeutic specialization." },
  { title: "Optimized Bulk Ordering", desc: "Seamless ordering through our clinical team with volume-based pricing for clinic operations." },
  { title: "Fresh Lab Delivery", desc: "Direct fulfillment to your clinic, ensuring the highest stability and potency of active extracts." },
];

const TESTIMONIALS = [
  { name: "Dr. Meera Singh", role: "Clinical Herbalist", quote: "The formulations are refined, reliable — I see measurable clinical outcomes in my patients consistently." },
  { name: "Ajay Patel", role: "Patient", quote: "From day one I noticed the difference. No side effects, just steady relief and genuine improvement." },
  { name: "Dr. Kavita Rao", role: "Physician", quote: "As a physician, I'm selective about what I recommend. Eucrasia meets the bar — and then exceeds it." },
];

/* ------------------------------------------------------------------ */

const initials = (name) =>
  name.replace(/^Dr\.?\s+/i, "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

const productHref = (p) => (p.type === "kit" ? `/product/${p.id}` : `/doctors/${p.id}`);

const cleanIndication = (text = "") => {
  const t = text.replace(/^Indications:\s*/i, "").trim();
  return t.length > 96 ? `${t.slice(0, 94).replace(/[\s,(]+\S*$/, "")}…` : t;
};

const splitBenefits = (b) => {
  if (!b) return [];
  if (Array.isArray(b)) return b;
  return String(b).split(/\s*[,·]\s*/).map((s) => s.trim()).filter(Boolean);
};

const mergeKit = (db) => {
  const local = localKits.find((l) => l.id === db.id);
  if (!local) return db;
  const dbImg = db.image && db.image.includes("supabase.co");
  const dbCarousel = db.carouselImages?.length > 0 && db.carouselImages[0].includes("supabase.co");
  return {
    ...local,
    ...db,
    image: dbImg ? db.image : local.image,
    carouselImages: dbCarousel ? db.carouselImages : local.carouselImages,
  };
};

const mergeKits = (dbKits) => dbKits.map((db) => withLocalKitImages(mergeKit(db)));

const Home = () => {
  const location = useLocation();
  const [orderSuccess, setOrderSuccess] = useState(!!location.state?.orderSuccess);
  const [products, setProducts] = useState([]);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const prevTitle = updateSEO(HOME_SEO, "/");
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    if (!location.state?.orderSuccess) return undefined;
    setOrderSuccess(true);
    window.history.replaceState({}, "", location.pathname);
    const t = setTimeout(() => setOrderSuccess(false), 6000);
    return () => clearTimeout(t);
  }, [location.state?.orderSuccess, location.pathname]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { getWithSWR } = await import("../utils/fetchCache");
        const fetchProducts = async () => {
          const { data, error } = await supabase
            .from("products")
            .select("id, title, type, category, description, benefits, price, stock, image, carouselImages");
          if (error) throw error;
          return data || [];
        };
        const initial = await getWithSWR("products:home:v8", fetchProducts, (fresh) => {
          if (!cancelled) setProducts(fresh);
        });
        if (!cancelled && initial) setProducts(initial);
      } catch (err) {
        console.error("Error fetching products:", err);
      }
    })();
    (async () => {
      try {
        const { data, error } = await supabase
          .from("blogs")
          .select("id, title, tag, excerpt, image, published_at")
          .order("published_at", { ascending: false })
          .limit(3);
        if (error) throw error;
        if (!cancelled) setPosts(data || []);
      } catch (err) {
        console.error("Error fetching blogs:", err);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const dbKits = products.filter((p) => p.type === "kit");
  const kits = dbKits.length ? mergeKits(dbKits) : products.length ? [] : localKits;
  const areaProducts = (area) =>
    products.filter((p) => area.match.includes(String(p.category || "").toLowerCase()));

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const schemas = [
    { "@context": "https://schema.org", "@type": "Organization", name: "Eucrasia", description: "Clinical-grade Ayurvedic herbal formulations and doctor-trusted herbal extracts.", url: baseUrl },
    { "@context": "https://schema.org", "@type": "MedicalBusiness", name: "Eucrasia", description: "Evidence-based Ayurvedic herbal pharma. Doctor-trusted formulations for clinical use.", url: baseUrl },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: HOME_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];
  if (kits.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: kits.slice(0, 4).map((k, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: { "@type": "Product", name: k.title, description: k.description || "Ayurvedic wellness kit", url: `${baseUrl}/product/${k.id}` },
      })),
    });
  }

  return (
    <main className="hm" role="main">
      {orderSuccess && (
        <div className="hm-toast" role="status">Order placed successfully! Thank you for your purchase.</div>
      )}
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}

      <h1 className="hm-sr">Eucrasia — Premium Ayurvedic Wellness and doctor-trusted clinical formulations</h1>

      <HomeHero />

      {/* ── Credentials ───────────────────────────────────────── */}
      <section className="hm-creds" aria-label="Clinically tested & trusted formulations">
        <div className="hm-wrap">
          <dl className="hm-creds__grid">
            {CREDENTIALS.map((c) => (
              <div key={c.label} className="hm-creds__item">
                <dt className="hm-creds__label">{c.label}</dt>
                <dd className="hm-creds__value">{c.value}</dd>
              </div>
            ))}
          </dl>
          <ul className="hm-creds__assure">
            {ASSURANCES.map((a) => (
              <li key={a}><CheckIcon className="hm-ico" />{a}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Extract advantage ─────────────────────────────────── */}
      <section className="hm-sec hm-extract" aria-labelledby="hm-extract-title">
        <div className="hm-wrap">
          <div className="hm-extract__intro">
            <div className="hm-extract__text">
              <h2 id="hm-extract-title" className="hm-h2">Designed for precise clinical response</h2>
              <h3 className="hm-extract__sub">Extracting the best from nature</h3>
              <p className="hm-lead">10x more concentrated than raw herbs for rapid onset.</p>
              <p className="hm-body">
                Our standardized extracts isolate the potent phytochemicals, ensuring consistent reliability
                that raw herbs simply cannot match.
              </p>
              <Link to="/why-eucrasia" className="hm-link">See Why Eucrasia</Link>
            </div>
            <figure className="hm-extract__figure">
              <img src={naturalExtractImage} alt="Botanicals and standardized herbal extract" loading="lazy" width="1500" height="1500" />
            </figure>
          </div>

          <div className="hm-compare">
            <h3 className="hm-h3">Concentration for faster &amp; targeted relief</h3>
            <table className="hm-compare__table">
              <thead>
                <tr>
                  <th scope="col">Raw Botanicals</th>
                  <th scope="col">Eucrasia Extracts</th>
                </tr>
              </thead>
              <tbody>
                {RAW_VS_EXTRACT.map((r) => (
                  <tr key={r.raw}>
                    <td>{r.raw}</td>
                    <td><CheckIcon className="hm-ico" />{r.extract}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td>Raw herbs contain non-essential fibers and potential contaminants that dilute efficacy and slow down absorption.</td>
                  <td>Our extracts concentrate the essential alkaloids and antioxidants, delivering precisely what the body needs for rapid restoration.</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <dl className="hm-benefits">
            {EXTRACT_BENEFITS.map((b) => (
              <div key={b.title} className="hm-benefits__item">
                <dt>{b.title}</dt>
                <dd>{b.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Therapeutic areas ─────────────────────────────────── */}
      <section className="hm-sec hm-areas" aria-labelledby="hm-areas-title">
        <div className="hm-wrap">
          <header className="hm-sechead">
            <h2 id="hm-areas-title" className="hm-h2">Therapeutic areas</h2>
            <p className="hm-body">
              Our full range of 10x standardized formulations, segmented by therapeutic specialization.
            </p>
            <Link to="/therapeutic-index" className="hm-link">Open the Therapeutic Index</Link>
          </header>
          <ul className="hm-areas__grid">
            {AREAS.map((area) => {
              const list = areaProducts(area);
              return (
                <li key={area.name} className="hm-area">
                  <div className="hm-area__img">
                    <img src={area.image} alt="" loading="lazy" width="800" height="436" />
                  </div>
                  <h3 className="hm-area__name">{area.name}</h3>
                  {list.length > 0 && (
                    <ul className="hm-area__products">
                      {list.map((p) => (
                        <li key={p.id}>
                          <Link to={productHref(p)}>{p.title}</Link>
                          {p.type === "doctor" && p.description && (
                            <span className="hm-area__ind">{cleanIndication(p.description)}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── Combo packs ───────────────────────────────────────── */}
      <section className="hm-sec hm-kits" aria-labelledby="hm-kits-title">
        <div className="hm-wrap">
          <header className="hm-sechead hm-sechead--row">
            <div>
              <h2 id="hm-kits-title" className="hm-h2">Curated for holistic wellness</h2>
              <p className="hm-body">Ayurvedic caplets and gel combo packs, available to order online.</p>
            </div>
            <Link to="/combo-packs" className="hm-link">View all combo packs</Link>
          </header>
          {kits.length === 0 ? (
            <p className="hm-body">
              Wellness combo packs coming soon. <Link to="/combo-packs" className="hm-link">Explore combo packs</Link>
            </p>
          ) : (
            <div className="hm-kits__list">
              {kits.map((kit) => <KitFeature key={kit.id} kit={kit} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Process ───────────────────────────────────────────── */}
      <section className="hm-sec hm-process" aria-labelledby="hm-process-title">
        <div className="hm-wrap">
          <div className="hm-process__head">
            <div>
              <h2 id="hm-process-title" className="hm-h2">How a Eucrasia formulation is made</h2>
              <p className="hm-body">
                Drawing from 47+ years of manufacturing &amp; marketing expertise — choosing the right herb in the
                right concentration for a disease, and collaborating with Ayurvedic physicians to confirm measurable
                health outcomes.
              </p>
            </div>
            <figure className="hm-process__figure">
              <img src={researchImage} alt="Eucrasia research laboratory" loading="lazy" width="1500" height="844" />
            </figure>
          </div>
          <ol className="hm-process__steps">
            {PROCESS.map((s, i) => (
              <li key={s.title} className="hm-step">
                <span className="hm-step__num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="hm-step__title">{s.title}</h3>
                <p className="hm-step__desc">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── D2D ───────────────────────────────────────────────── */}
      <section className="hm-d2d" aria-labelledby="hm-d2d-title">
        <div className="hm-wrap hm-d2d__grid">
          <div className="hm-d2d__copy">
            <h2 id="hm-d2d-title" className="hm-h2">Direct To Doctors (D2D)</h2>
            <p className="hm-lead">
              Our D2D formulations are high-concentration therapeutic agents designed for professional diagnosis
              and prescription.
            </p>
            <p className="hm-body">
              By eliminating middlemen, we ensure that every batch delivered to your clinic is fresh from our lab,
              maintaining the integrity of our standardized extracts and providing better value for your practice.
            </p>
            <ol className="hm-d2d__steps">
              {D2D_STEPS.map((s) => (
                <li key={s.title}>
                  <strong>{s.title}</strong>
                  <span>{s.desc}</span>
                </li>
              ))}
            </ol>
            <div className="hm-d2d__actions">
              <Link to="/doctors" className="hm-btn hm-btn--light">Visit the practitioner registry</Link>
              <Link to="/contact" className="hm-link hm-link--light">Talk to our clinical team</Link>
            </div>
          </div>
          <figure className="hm-d2d__figure">
            <img src={practitionersImage} alt="Therapeutic Ayurveda for practitioners" loading="lazy" width="1536" height="1024" />
          </figure>
        </div>
      </section>

      {/* ── Statement ─────────────────────────────────────────── */}
      <section className="hm-statement" style={{ backgroundImage: `url(${ctaImage})` }} aria-label="Our philosophy">
        <div className="hm-wrap">
          <p className="hm-statement__quote">
            Churning the sea of Ayurvedic knowledge to extract the best for consumers.
          </p>
          <p className="hm-statement__sub">
            Discover physician-preferred formulations designed for measurable health outcomes.
          </p>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────── */}
      <section className="hm-sec hm-voices" aria-labelledby="hm-voices-title">
        <div className="hm-wrap">
          <header className="hm-sechead hm-sechead--row">
            <h2 id="hm-voices-title" className="hm-h2">Trusted by those who matter most</h2>
            <Link to="/reviews" className="hm-link">Read reviews</Link>
          </header>
          <div className="hm-voices__grid">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="hm-voice">
                <div className="hm-voice__stars" aria-label="Rated 5 out of 5">
                  {[0, 1, 2, 3, 4].map((i) => <StarIcon key={i} className="hm-star" />)}
                </div>
                <blockquote className="hm-voice__quote">{t.quote}</blockquote>
                <figcaption className="hm-voice__who">
                  <span className="hm-voice__mono" aria-hidden="true">{initials(t.name)}</span>
                  <span>
                    <span className="hm-voice__name">{t.name}</span>
                    <span className="hm-voice__role">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── Journal ───────────────────────────────────────────── */}
      {posts.length > 0 && (
        <section className="hm-sec hm-journal" aria-labelledby="hm-journal-title">
          <div className="hm-wrap">
            <header className="hm-sechead hm-sechead--row">
              <h2 id="hm-journal-title" className="hm-h2">Herbal research &amp; insights</h2>
              <Link to="/blogs" className="hm-link">All articles</Link>
            </header>
            <div className="hm-journal__grid">
              {posts.map((post) => (
                <article key={post.id} className="hm-post">
                  <Link to={`/blogs/${post.id}`} className="hm-post__link">
                    {post.image && (
                      <div className="hm-post__img">
                        <img
                          src={getOptimizedImageUrl(post.image, "card")}
                          alt=""
                          loading="lazy"
                          onError={(e) => { e.currentTarget.parentElement.style.display = "none"; }}
                        />
                      </div>
                    )}
                    {post.tag && <p className="hm-post__tag">{post.tag}</p>}
                    <h3 className="hm-post__title">{post.title}</h3>
                    {post.excerpt && <p className="hm-post__excerpt">{post.excerpt}</p>}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ───────────────────────────────────────────────── */}
      <section className="hm-sec hm-faq" aria-labelledby="hm-faq-title">
        <div className="hm-wrap hm-faq__grid">
          <div>
            <h2 id="hm-faq-title" className="hm-h2">Ayurvedic Herbal Extracts &amp; Clinical Wellness</h2>
            <p className="hm-body">
              Everything you need to know about our clinical-grade formulations, standardized extracts, and
              doctor-endorsed approach.
            </p>
            <Link to="/why-eucrasia" className="hm-link">Learn more about our science</Link>
          </div>
          <div className="hm-faq__list">
            {HOME_FAQS.map((f, i) => (
              <details key={f.q} className="hm-faq__item" open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

const KitFeature = ({ kit }) => {
  const { addItem } = useCart();
  const images = [kit.image, ...(kit.carouselImages || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const [active, setActive] = useState(0);
  const benefits = splitBenefits(kit.benefits).slice(0, 4);
  const outOfStock = (kit.stock ?? 0) === 0;

  return (
    <article className="hm-kit">
      <div className="hm-kit__gallery">
        <div className="hm-kit__main">
          <img
            src={getOptimizedImageUrl(images[active], "card")}
            alt={`${kit.title} - Ayurvedic wellness combo pack`}
            loading="lazy"
            onError={(e) => { if (kit.image && e.currentTarget.src !== kit.image) e.currentTarget.src = kit.image; }}
          />
        </div>
        {images.length > 1 && (
          <div className="hm-kit__thumbs" role="group" aria-label={`${kit.title} photos`}>
            {images.slice(0, 4).map((src, i) => (
              <button
                key={src + i}
                type="button"
                className={`hm-kit__thumb${i === active ? " is-active" : ""}`}
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={i === active}
              >
                <img src={getOptimizedImageUrl(src, "thumbnail")} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="hm-kit__info">
        {kit.category && <p className="hm-kit__cat">{kit.category}</p>}
        <h3 className="hm-kit__title">{kit.title}</h3>
        {kit.description && <p className="hm-body">{kit.description}</p>}
        {benefits.length > 0 && (
          <ul className="hm-kit__benefits">
            {benefits.map((b) => <li key={b}><CheckIcon className="hm-ico" />{b}</li>)}
          </ul>
        )}
        <div className="hm-kit__buy">
          <div>
            <p className="hm-kit__price">{displayPrice(kit.price)}</p>
            <p className="hm-kit__stock">{outOfStock ? "Out of stock" : `${kit.stock} in stock`}</p>
          </div>
          <div className="hm-kit__actions">
            <button type="button" className="hm-btn hm-btn--solid" onClick={() => addItem(kit.id, kit)} disabled={outOfStock}>
              Add to cart
            </button>
            <Link to={`/product/${kit.id}`} className="hm-btn hm-btn--line">Details</Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default Home;
