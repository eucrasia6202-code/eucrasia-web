import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import "./Doctors.css";
import { HandshakeIcon, LabIcon, PackageIcon, LeafIcon, LockIcon, CheckIcon, XIcon, BookIcon, BuildingIcon, ArrowRightIcon, ArrowLeftIcon, WarningIcon } from "../components/Icons";
import { supabase } from "../supabaseClient";
import doctorHeroImage from "../assets/optimized/d2d3.png";
import { doctorProducts } from "../data/doctorProducts";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { displayPrice } from "../utils/priceUtils";

const LIST_COLUMNS = "id, title, image, category, description, benefits, dosage, price, details, expandable, stock";

import imgBone from "../assets/optimized/bone and joint.webp";
import { updateSEO } from "../utils/seo";
import imgStress from "../assets/optimized/Stress & Anxiety.webp";
import imgAntibiotic from "../assets/optimized/Herbal Antibiotic.webp";
import imgHemorrhoids from "../assets/optimized/Hemorrhoids.webp";
import imgGastro from "../assets/optimized/Gastro.webp";
import imgDiabetes from "../assets/optimized/Diabetes.webp";
import imgLiver from "../assets/optimized/Liver.webp";
import imgReproductive from "../assets/optimized/Reproductive System.webp";
import imgVascular from "../assets/optimized/Vascular System.webp";

const CATEGORY_IMAGE_MAP = {
  "Bone & Joint": imgBone,
  "Stress & Anxiety": imgStress,
  "Herbal Antibiotic": imgAntibiotic,
  "Hemorrhoids": imgHemorrhoids,
  "Gastro": imgGastro,
  "Diabetes": imgDiabetes,
  "Liver": imgLiver,
  "Reproductive": imgReproductive,
  "Vascular": imgVascular,
};

const DEFAULT_CATEGORY_IMAGE = imgBone;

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
  {
    num: "01",
    Icon: HandshakeIcon,
    label: "Professional Registry",
    desc: "Clinicians register with valid credentials to ensure access is restricted to qualified professionals.",
  },
  {
    num: "02",
    Icon: LabIcon,
    label: "Therapeutic Browsing",
    desc: "Access our full range of 10x standardized formulations, segmented by therapeutic specialization.",
  },
  {
    num: "03",
    Icon: PackageIcon,
    label: "Optimized Bulk Ordering",
    desc: "Seamless ordering through our clinical team with volume-based pricing for clinic operations.",
  },
  {
    num: "04",
    Icon: LeafIcon,
    label: "Fresh Lab Delivery",
    desc: "Direct fulfillment to your clinic, ensuring the highest stability and potency of active extracts.",
  },
];

const MARQUEE_ITEMS = [
  "D2D — Direct to Clinic",
  "Physician-Only Formulations",
  "Unrivaled Extract Potency",
  "Zero Retail Interference",
  "Evidence-Based Validation",
  "Streamlined Practitioner Supply",
  "Purity Beyond Standards",
];



// ── ANIMATION VARIANTS ─────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const ITEMS_PER_PAGE = 9;

const Doctors = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [openFaq, setOpenFaq] = useState(null);
  const [activeProductIndex, setActiveProductIndex] = useState(0);
  const [slideCount, setSlideCount] = useState(1);
  const productsRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);

  // SEO
  useEffect(() => {
    const prevTitle = updateSEO(DOCTORS_SEO, "/doctors");
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    const fetchDoctorProducts = async () => {
      try {
        const { getWithSWR } = await import("../utils/fetchCache");
        const cacheKey = "products:doctor:v6";

        const fetchFromDb = async () => {
          const { data, error } = await supabase
            .from("products")
            .select(LIST_COLUMNS)
            .eq("type", "doctor");
          if (error) throw error;

          const fromDb = data || [];
          if (fromDb.length > 0) {
            return fromDb.map((db) => {
              const local = doctorProducts.find((p) => p.id === db.id);
              if (!local) return db;
              const dbHasStoredImg = db.image && db.image.includes("supabase.co");
              const dbHasStoredCarousel = db.carouselImages && db.carouselImages.length > 0 && db.carouselImages[0].includes("supabase.co");
              return {
                ...local,
                ...db,
                image: dbHasStoredImg ? db.image : local.image,
                carouselImages: dbHasStoredCarousel ? db.carouselImages : local.carouselImages,
              };
            });
          }
          return doctorProducts;
        };

        const initialProducts = await getWithSWR(cacheKey, fetchFromDb, (fresh) => {
          setProducts(fresh);
        });
        if (initialProducts) {
          setProducts(initialProducts);
        }
      } catch (err) {
        console.error("Error fetching doctor products:", err);
        setProducts(doctorProducts);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctorProducts();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    const catList = unique.map((name) => ({
      name,
      image: CATEGORY_IMAGE_MAP[name] || DEFAULT_CATEGORY_IMAGE,
    }));
    return [{ name: "All", image: DEFAULT_CATEGORY_IMAGE, isAll: true }, ...catList];
  }, [products]);

  useEffect(() => {
    if (!activeCategory && categories.length > 0) setActiveCategory(categories[0]);
  }, [categories, activeCategory]);

  const filteredProducts = useMemo(
    () =>
      activeCategory?.isAll
        ? products
        : activeCategory
          ? products.filter((p) => p.category === activeCategory.name)
          : [],
    [activeCategory, products]
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(
    () =>
      filteredProducts.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE),
    [filteredProducts, currentPage]
  );

  useEffect(() => {
    setCurrentPage(1);
    setActiveProductIndex(0);
  }, [activeCategory?.name]);

  useEffect(() => {
    setActiveProductIndex(0);
    const container = productsRef.current;
    if (container) container.scrollTo({ left: 0, behavior: "smooth" });
  }, [currentPage]);

  const getCarouselStep = (container) => {
    const card = container.firstElementChild;
    if (!card) return container.clientWidth || 1;
    const gap = parseFloat(getComputedStyle(container).columnGap) || 0;
    return card.offsetWidth + gap;
  };

  const syncCarouselState = () => {
    const container = productsRef.current;
    if (!container) return;
    const step = getCarouselStep(container);
    const maxScroll = container.scrollWidth - container.clientWidth;
    const count = maxScroll <= 1 ? 1 : Math.round(maxScroll / step) + 1;
    const index = maxScroll <= 1
      ? 0
      : container.scrollLeft >= maxScroll - 2
        ? count - 1
        : Math.round(container.scrollLeft / step);
    setSlideCount(count);
    setActiveProductIndex(Math.min(index, count - 1));
  };

  const scrollToSlide = (i) => {
    const container = productsRef.current;
    if (!container) return;
    const target = Math.max(0, Math.min(i, slideCount - 1));
    container.scrollTo({ left: target * getCarouselStep(container), behavior: "smooth" });
    setActiveProductIndex(target);
  };

  useEffect(() => {
    const frame = requestAnimationFrame(syncCarouselState);
    window.addEventListener("resize", syncCarouselState);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", syncCarouselState);
    };
  }, [paginatedProducts]);

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // if (loading)
  //   return (
  //     <div className="d2d-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Outfit', sans-serif", color: "#059669" }}>
  //       Loading Therapeutic Index…
  //     </div>
  //   );

  // JSON-LD
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: D2D_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
  const medicalSchema = {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    name: "Eucrasia D2D",
    description: "Direct-to-Doctor supply of Ayurvedic therapeutic products.",
    url: typeof window !== "undefined" ? window.location.href : "",
  };

  return (
    <main className="d2d-page" role="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(medicalSchema) }} />
      <h1 className="sr-only">Eucrasia D2D — Ayurvedic Therapeutic Products for Doctors | Direct-to-Doctor Supply</h1>

      {/* ══ 1. HERO ══ */}
      <header ref={heroRef} className="d2d-hero" aria-label="D2D hero">
        <motion.div className="d2d-hero-bg" style={{ y: heroY, opacity: heroOpacity }}>
          <img
            src={doctorHeroImage}
            alt="Eucrasia D2D — Therapeutic Ayurveda for practitioners"
            className="d2d-hero-bg-img"
            loading="lazy"
            decoding="async"
          />
        </motion.div>

        {/* decorative rings */}
        {!reduceMotion && (
          <>
            <div className="d2d-hero-ring d2d-hero-ring--1" aria-hidden="true" />
            <div className="d2d-hero-ring d2d-hero-ring--2" aria-hidden="true" />
            <div className="d2d-hero-ring d2d-hero-ring--3" aria-hidden="true" />
          </>
        )}

        <div className="d2d-hero-inner">
          {/* Left: copy */}
          <motion.div
            className="d2d-hero-content"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
          >
            <h2 className="d2d-hero-title font-serif">
              D2D<br />
              <span className="block mt-2 text-4xl sm:text-5xl md:text-6xl font-medium text-emerald-100 font-serif">Direct to Doctors</span>
            </h2>
            <p className="mt-4 mb-2 text-xl md:text-2xl text-emerald-50/90 font-medium">
              Direct &amp; Exclusive supplies to Ayurved Doctors
            </p>
            
            <div className="flex items-center gap-4 w-full max-w-[440px] mb-6 sm:mb-10 opacity-70">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-emerald-200" />
              <svg className="w-8 h-8 text-emerald-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2v20M12 4c2 0 4 2 4 4s-2 4-4 4M12 4c-2 0-4 2-4 4s2 4 4 4M7 8c-3 0-5 2-5 5s2 5 5 5h10c3 0 5-2 5-5s-2-5-5-5" strokeLinecap="round" />
              </svg>
              <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-emerald-200" />
            </div>

            <div className="d2d-hero-cta-row">
              <a href="#therapeutic-index" className="d2d-btn-primary">
                View Therapeutic Index ↓
              </a>
              <Link to="/contact" className="d2d-btn-ghost inline-flex items-center gap-2">
                Bulk Orders <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="d2d-hero-scroll" aria-hidden="true">
          <span className="d2d-scroll-line" />
          <span className="d2d-scroll-text">scroll</span>
        </div>
      </header>

      {/* ══ 2. MARQUEE ══ */}
      <div className="d2d-marquee-section" aria-hidden="true">
        <div className="d2d-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="d2d-marquee-item">
              {item}
              <span className="d2d-marquee-sep" />
            </span>
          ))}
        </div>
      </div>

      {/* ══ 3. D2D MODEL ══ */}
      <section className="d2d-model-section" aria-labelledby="d2d-model-heading">
        <div className="d2d-model-inner">
          {/* Text col */}
          <motion.div
            className="d2d-model-text-col"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.22 }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="d2d-model-eyebrow-row">
              <span className="d2d-chip">D2D Model</span>
            </motion.div>
            <motion.h2 id="d2d-model-heading" variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-emerald-950 mb-6 tracking-tight leading-tight">
              Exclusive supply to Ayurved Doctors only
            </motion.h2>
            <motion.p variants={fadeUp} className="d2d-model-desc">
              Eucrasia’s D2D model quality, result oriented products exclusively to only Ayurved Doctors, ensuring direct supply and right dispensation to the patients.
            </motion.p>
            <motion.ul variants={stagger} className="d2d-model-rules">
              {[
                { Icon: XIcon, text: "No online supply to Patients/Retailers/Distributors" },
                { Icon: CheckIcon, text: "Only Ayurved Doctors competent to dispense" },
                { Icon: CheckIcon, text: "Volume based discounts to Ayurved clinics" },
              ].map((rule, i) => (
                <motion.li key={i} variants={fadeUp} className="d2d-model-rule">
                  <span className="d2d-model-rule-icon"><rule.Icon className="w-5 h-5" /></span>
                  <span className="d2d-model-rule-text">{rule.text}</span>
                </motion.li>
              ))}
            </motion.ul>
            
            <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-2 font-medium text-emerald-800 text-lg">
              <p>✓ Review our Therapeutic Index to know about the products</p>
              <p>✓ Read the Label to decide</p>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-8">
              <Link to="/contact" className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-3 rounded-full font-medium transition-colors cursor-pointer">
                Contact/call to place orders <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Visual col */}
          <motion.div
            className="d2d-model-visual-col"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            <div className="d2d-model-stat-stack">
              <motion.div variants={fadeUp}>
                <div className="d2d-model-stat-card">
                  <div className="d2d-model-stat-num">120+</div>
                  <div className="d2d-model-stat-label">Clinic partnerships across India</div>
                </div>
              </motion.div>
              <motion.div
                variants={fadeUp}
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}
              >
                <div className="d2d-model-stat-card">
                  <div className="d2d-model-stat-num">45+</div>
                  <div className="d2d-model-stat-label">Doctor endorsements</div>
                </div>
                <div className="d2d-model-stat-card">
                  <div className="d2d-model-stat-num">18</div>
                  <div className="d2d-model-stat-label">Clinical studies completed</div>
                </div>
              </motion.div>
              <motion.div variants={fadeUp} className="d2d-model-disclaimer">
                <div className="d2d-model-disclaimer-label inline-flex items-center gap-1.5"><WarningIcon className="w-4 h-4" /> Disclaimer</div>
                <p className="d2d-model-disclaimer-text">
                  These products are not for sale to retailers/distributors/patients.
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══ 4. THERAPEUTIC INDEX — category + products ══ */}
      <section id="therapeutic-index" className="d2d-categories-section" aria-labelledby="d2d-ti-heading">
        <div className="d2d-categories-inner">
          <motion.div
            className="d2d-categories-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="d2d-chip">Categories</motion.span>
            <motion.h2 id="d2d-ti-heading" variants={fadeUp} className="d2d-categories-heading">
              Therapeutic Index
            </motion.h2>
          </motion.div>

          {/* Category pills */}
          <div className="d2d-cat-scroll" role="tablist" aria-label="Product categories">
            {categories.map((cat, i) => (
              <motion.button
                key={cat.name}
                role="tab"
                aria-selected={activeCategory?.name === cat.name}
                className={`d2d-cat-btn ${activeCategory?.name === cat.name ? "d2d-cat-btn--active" : ""}`}
                onClick={() => setActiveCategory(cat)}
                whileHover={{ scale: reduceMotion ? 1 : 1.04 }}
                whileTap={{ scale: 0.97 }}
                animate={reduceMotion ? {} : { y: [0, -5, 0] }}
                transition={{
                  delay: i * 0.06,
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <span className="d2d-cat-avatar">
                  <img src={cat.image} alt={cat.name} loading="lazy" decoding="async" />
                </span>
                <span className="d2d-cat-name">{cat.name}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 5. PRODUCTS ══ */}
      <section className="d2d-products-section">
        <div className="d2d-products-inner">
          <div className="d2d-products-header">
            <h2 className="d2d-products-title">
              {activeCategory?.name || "Products"}
            </h2>
            {filteredProducts.length > 0 && (
              <span className="d2d-products-count">
                {filteredProducts.length} formulation{filteredProducts.length !== 1 ? "s" : ""}
                {totalPages > 1 && ` · Page ${currentPage} of ${totalPages}`}
              </span>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="d2d-products-empty">No products listed for this category yet.</div>
          ) : (
            <>
              <div className="d2d-products-carousel-wrapper">
                <div className="d2d-carousel-track">
                {slideCount > 1 && (
                  <>
                    <button
                      type="button"
                      className="d2d-carousel-arrow d2d-carousel-arrow--prev"
                      onClick={() => scrollToSlide(activeProductIndex - 1)}
                      disabled={activeProductIndex === 0}
                      aria-label="Previous products"
                    >
                      <ArrowLeftIcon className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      className="d2d-carousel-arrow d2d-carousel-arrow--next"
                      onClick={() => scrollToSlide(activeProductIndex + 1)}
                      disabled={activeProductIndex >= slideCount - 1}
                      aria-label="Next products"
                    >
                      <ArrowRightIcon className="w-5 h-5" />
                    </button>
                  </>
                )}
                <motion.div
                  ref={productsRef}
                  key={`${activeCategory?.name}-${currentPage}`}
                  className="d2d-product-carousel"
                  initial="hidden"
                  animate="visible"
                  variants={stagger}
                  onScroll={syncCarouselState}
                >
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} reduceMotion={reduceMotion} />
                  ))}
                </motion.div>
                </div>

                {/* Carousel Controls */}
                {slideCount > 1 && (
                  <div className="d2d-products-controls">
                    <div className="d2d-products-dots">
                      {Array.from({ length: slideCount }, (_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => scrollToSlide(i)}
                          className={`d2d-products-dot ${activeProductIndex === i ? "active" : ""}`}
                          aria-label={`Go to product ${i + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Pagination Controls (Next/Prev Page) */}
                {totalPages > 1 && (
                  <div className="d2d-pagination">
                    <button
                      className="d2d-pagination-btn"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      aria-label="Previous Page"
                    >
                      <ArrowLeftIcon className="w-4 h-4 mr-2" /> Previous
                    </button>
                    
                    <div className="d2d-pagination-pages">
                      {[...Array(totalPages)].map((_, i) => (
                        <button
                          key={i}
                          className={`d2d-pagination-btn ${currentPage === i + 1 ? "d2d-pagination-btn--active" : ""}`}
                          onClick={() => goToPage(i + 1)}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>

                    <button
                      className="d2d-pagination-btn"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      aria-label="Next Page"
                    >
                      Next <ArrowRightIcon className="w-4 h-4 ml-2" />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ══ 6. HOW IT WORKS — process steps ══ */}
      <section className="d2d-process-section" aria-labelledby="d2d-process-heading">
        <div className="d2d-process-inner">
          <motion.div
            className="d2d-process-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="d2d-chip-light">How It Works</motion.span>
            <motion.h2 id="d2d-process-heading" variants={fadeUp} className="d2d-process-heading">
              The D2D Supply Process
            </motion.h2>
          </motion.div>

          <motion.div
            className="d2d-process-steps"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.18 }}
            variants={stagger}
          >
            {D2D_PROCESS.map((step, i) => (
              <motion.div
                key={step.num}
                className="d2d-process-step"
                variants={fadeUp}
                whileHover={reduceMotion ? {} : { y: -6 }}
                transition={{ duration: 0.25 }}
              >
                <div className="d2d-process-step-num">{step.num}</div>
                <div className="d2d-process-step-icon"><step.Icon className="w-6 h-6" /></div>
                <h3 className="d2d-process-step-label">{step.label}</h3>
                <p className="d2d-process-step-desc">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ 7. FAQ ══ */}
      <section className="d2d-faq-section" aria-labelledby="d2d-faq-heading">
        <div className="d2d-faq-inner">
          <motion.div
            className="d2d-faq-left"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={stagger}
          >
            <motion.span variants={fadeUp} className="d2d-chip">FAQ</motion.span>
            <motion.h2 id="d2d-faq-heading" variants={fadeUp} className="d2d-faq-heading">
              Frequently Asked<br />Questions
            </motion.h2>
            <motion.p variants={fadeUp} className="d2d-faq-sub">
              Everything you need to know about the D2D programme, ordering process, and practitioner eligibility.
            </motion.p>
            <motion.div variants={fadeUp}>
              <Link to="/contact" className="d2d-faq-cta inline-flex items-center gap-2">
                Contact Our Team <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </motion.div>
          </motion.div>

          <div className="d2d-faq-right">
            {D2D_FAQS.map((faq, i) => (
              <div key={i} className="d2d-faq-item">
                <button
                  type="button"
                  className="d2d-faq-question"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                >
                  <span className="d2d-faq-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="d2d-faq-q-text">{faq.q}</span>
                  <span className={`d2d-faq-chevron ${openFaq === i ? "d2d-faq-chevron--open" : ""}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </span>
                </button>
                <div className={`d2d-faq-answer ${openFaq === i ? "d2d-faq-answer--open" : ""}`}>
                  <div className="d2d-faq-answer-inner">{faq.a}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 8. RELATED RESOURCES ══ */}
      <section className="d2d-links-section">
        <div className="d2d-links-inner">
          <h2 className="d2d-links-heading">Related Resources</h2>
          <div className="d2d-links-row">
            <Link to="/blogs" className="d2d-link-pill inline-flex items-center gap-2">
              <BookIcon className="w-5 h-5" /> Wellness Blog — Research &amp; Insights
            </Link>
            <Link to="/about" className="d2d-link-pill inline-flex items-center gap-2">
              <BuildingIcon className="w-5 h-5" /> About Eucrasia — Quality &amp; Sourcing
            </Link>
            <Link to="/contact" className="d2d-link-pill inline-flex items-center gap-2">
              <HandshakeIcon className="w-5 h-5" /> Discover Program — Clinic Partnerships
            </Link>
          </div>
        </div>
      </section>

      {/* ══ 9. CTA ══ */}
      <section className="d2d-cta-section">
        <div className="d2d-cta-inner">
          <motion.h2
            className="d2d-cta-heading"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            Ready to partner with<br /><em>Eucrasia D2D?</em>
          </motion.h2>
          <motion.p
            className="d2d-cta-desc"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.12 }}
          >
            Ayurvedic doctors and clinic owners: explore our formulations above or contact us for bulk orders and clinic partnership inquiries.
          </motion.p>
          <motion.div
            className="d2d-cta-btns"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.22 }}
          >
            <a href="#therapeutic-index" className="d2d-cta-btn-primary">
              View Therapeutic Index ↑
            </a>
            <Link to="/contact" className="d2d-cta-btn-ghost inline-flex items-center gap-2">
              Contact for Bulk Orders <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
};

const ProductCard = ({ product, reduceMotion }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const images = product.carouselImages && product.carouselImages.length > 0
    ? product.carouselImages
    : [product.image];

  return (
    <motion.div
      className="d2d-product-card"
      variants={fadeUp}
      whileHover={reduceMotion ? {} : { y: -6 }}
      transition={{ duration: 0.25 }}
      onMouseLeave={() => setActiveImageIndex(0)}
    >
      <div className="d2d-product-card-img-wrap" style={{ position: "relative" }}>
        <img
          src={getOptimizedImageUrl(images[activeImageIndex], "card")}
          alt={product.title}
          loading="lazy"
          decoding="async"
          className="d2d-product-card-img"
          onError={(e) => { e.target.src = categoryImages[0]; }}
        />
        {images.length > 1 && (
          <div style={{ position: "absolute", bottom: "8px", left: 0, right: 0, display: "flex", justifyContent: "center", gap: "6px" }}>
            {images.map((img, i) => (
              <span
                key={i}
                onMouseEnter={() => setActiveImageIndex(i)}
                style={{
                  width: "8px", height: "8px", borderRadius: "50%",
                  background: activeImageIndex === i ? "#059669" : "rgba(255,255,255,0.7)",
                  border: "1px solid rgba(0,0,0,0.1)", cursor: "pointer", transition: "all 0.2s"
                }}
              />
            ))}
          </div>
        )}
      </div>
      <div className="d2d-product-card-body">
        <span className="d2d-product-category-tag">{product.category}</span>
        <h3 className="d2d-product-card-title">{product.title}</h3>
        <p className="d2d-product-card-desc">{product.description}</p>
        {product.benefits && (
          <p className="d2d-product-card-benefits">{product.benefits}</p>
        )}
        <div className="d2d-product-card-meta">
          {product.dosage && (
            <span className="d2d-product-dosage">{product.dosage}</span>
          )}
          {product.price && (
            <span className="d2d-product-price">{displayPrice(product.price)}</span>
          )}

        </div>
      </div>
      <div className="d2d-product-card-footer">
        <span className="d2d-product-doctor-tag inline-flex items-center gap-1.5"><LockIcon className="w-4 h-4" /> Doctor Only</span>
        <Link to={`/doctors/${product.id}`} className="d2d-product-link inline-flex items-center gap-2">
          View details <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
};

export default Doctors;
