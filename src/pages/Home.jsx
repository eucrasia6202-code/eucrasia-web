import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import LoadingScreen from "../components/LoadingScreen";
import { updateSEO } from "../utils/seo";
import ParallaxSection from "../components/ParallaxSection";
import { HospitalIcon, DoctorIcon, LabIcon, StarIcon, ChevronLeftIcon, ChevronRightIcon, ArrowRightIcon } from "../components/Icons";
import Reveal from "../components/Reveal";
import PrefetchLink from "../components/PrefetchLink";
import { buttonHover, cardHover, fadeUp } from "../animations/variants";

import { HOME_FAQS } from "../data/faqs";
import "./HomeRedesign.css";
import PremiumHero from "../components/PremiumHero";
import { useEffect, useRef, useState, lazy, Suspense } from "react";
const HomeFAQ = lazy(() => import("../components/HomeFAQ"));
import { useLocation } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useCart } from "../context/CartContext";
import { kits as localKits } from "../data/kits";
import { displayPrice } from "../utils/priceUtils";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import naturalExtractImage from "../assets/optimized/natural extract.webp";
import researchImage from "../assets/optimized/research.webp";
import doctorTrustedImage from "../assets/optimized/doctor trusted.webp";
import ctaImage from "../assets/optimized/g.webp";

const pillars = [
  {
    title: "Extracting the best from nature",
    desc: "10x more concentrated than raw herbs for rapid onset.",
    image: naturalExtractImage,
    tag: "Botanical",
    accent: "#059669",
  },
];

const stats = [
  { label: "Clinic Partnerships", value: 250, suffix: "+", Icon: HospitalIcon },
  { label: "Physician Endorsements", value: 415, suffix: "+", Icon: DoctorIcon },
  { label: "Validated Studies", value: 18, suffix: "", Icon: LabIcon },
];

const testimonials = [
  { name: "Dr. Meera Singh", role: "Clinical Herbalist" },
  { name: "Ajay Patel", role: "Patient" },
  { name: "Dr. Kavita Rao", role: "Physician" },
];

const testimonialImages = [
  "https://img.freepik.com/free-photo/portrait-smiling-female-doctor_53419-1682.jpg?semt=ais_hybrid&w=740&q=80",
  "https://img.freepik.com/free-photo/portrait-handsome-young-man_23-2148884338.jpg?semt=ais_hybrid&w=740&q=80",
  "https://img.freepik.com/free-photo/portrait-smiling-mature-woman_23-2148647480.jpg?semt=ais_hybrid&w=740&q=80",
];

const testimonialQuotes = [
  "The formulations are refined, reliable — I see measurable clinical outcomes in my patients consistently.",
  "From day one I noticed the difference. No side effects, just steady relief and genuine improvement.",
  "As a physician, I'm selective about what I recommend. Eucrasia meets the bar — and then exceeds it.",
];

// SEO
const HOME_SEO = {
  title: "Eucrasia | Premium Ayurvedic Wellness",
  description: "Experience Eucrasia - Premium ayurvedic wellness, herbal supplements & doctor-trusted clinical formulations in India. Clinical grade pharma for holistic well-being.",
  keywords: "ayurvedic wellness, clinical herbal supplements, premium ayurveda india, botanical extracts",
};







const MotionLink = motion.create(Link);

const Home = () => {
  const location = useLocation();
  const [statCounts, setStatCounts] = useState(stats.map(() => 0));

  const [featuredKits, setFeaturedKits] = useState([]);

  const [orderSuccess, setOrderSuccess] = useState(!!location.state?.orderSuccess);
  const [isMobile, setIsMobile] = useState(typeof window !== "undefined" ? window.innerWidth <= 768 : false);
  const statsRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (location.state?.orderSuccess) {
      setOrderSuccess(true);
      window.history.replaceState({}, "", location.pathname);
      const t = setTimeout(() => setOrderSuccess(false), 6000);
      return () => clearTimeout(t);
    }
  }, [location.state?.orderSuccess, location.pathname]);



  useEffect(() => {
    const prevTitle = updateSEO(HOME_SEO, "/");
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    const fetchFeaturedKits = async () => {
      try {
        const { getWithSWR } = await import("../utils/fetchCache");
        const cacheKey = "products:featured-kits:v5";

        const fetchFromDb = async () => {
          const { data, error } = await supabase
            .from("products")
            .select("id, title, image, carouselImages, category, description, price, stock")
            .eq("type", "kit")
            .limit(6);
          if (error) throw error;

          const kitsFromDb = data || [];
          if (kitsFromDb.length > 0) {
            return kitsFromDb.map(db => {
              const local = localKits.find(l => l.id === db.id);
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
          return localKits.slice(0, 6);
        };

        const initialKits = await getWithSWR(cacheKey, fetchFromDb, (fresh) => {
          setFeaturedKits(fresh);
        });
        if (initialKits) {
          setFeaturedKits(initialKits);
        }
      } catch (err) {
        console.error("Error fetching kits:", err);
        setFeaturedKits(localKits.slice(0, 6));
      }
    };
    fetchFeaturedKits();
  }, []);

  useEffect(() => {
    const node = statsRef.current;
    if (!node) return undefined;
    let animationFrame = 0;
    const duration = 1200;
    const animateCounts = () => {
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setStatCounts(stats.map((stat) => Math.round(stat.value * eased)));
        if (progress < 1) animationFrame = requestAnimationFrame(tick);
      };
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) animateCounts(); },
      { threshold: 0.35 }
    );
    observer.observe(node);
    return () => { cancelAnimationFrame(animationFrame); observer.disconnect(); };
  }, []);

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Eucrasia",
    description: "Clinical-grade Ayurvedic herbal formulations and doctor-trusted herbal extracts.",
    url: baseUrl,
  };
  const medicalBizSchema = {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    name: "Eucrasia",
    description: "Evidence-based Ayurvedic herbal pharma. Doctor-trusted formulations for clinical use.",
    url: baseUrl,
  };
  const productSchema = featuredKits.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: featuredKits.slice(0, 4).map((kit, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: { "@type": "Product", name: kit.title, description: kit.description || "Ayurvedic wellness kit", url: `${baseUrl}/product/${kit.id}` },
    })),
  } : null;
  const reviewSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Eucrasia",
    aggregateRating: { "@type": "AggregateRating", ratingValue: "5", reviewCount: testimonials.length },
    review: testimonials.map((t) => ({
      "@type": "Review",
      author: { "@type": "Person", name: t.name },
      reviewRating: { "@type": "Rating", ratingValue: "5" },
      reviewBody: "Eucrasia's formulas are refined, reliable, and patient-approved.",
    })),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <main className="home-page bg-white text-slate-900 overflow-x-hidden" role="main">
      {orderSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full bg-emerald-600 text-white text-sm font-semibold shadow-lg animate-fade-in">
          Order placed successfully! Thank you for your purchase.
        </div>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(medicalBizSchema) }} />
      {productSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      {/* ===== PREMIUM HERO CAROUSEL ===== */}
      <PremiumHero />


      {/* ===== MARQUEE (varied narrative for better engagement) ===== */}
      <section className="home-marquee-wrapper" aria-label="Product excellence">
        <div className="home-marquee-track" aria-hidden="true">
          {[
            "10x Concentrated Standardized Extracts",
            "Clinical-Grade Performance",
            "Ancient Wisdom, Scientifically Validated",
            "Doctor-Trusted Formulations",
            "Rapid Absorption for Quick Relief",
            "Evidence-Led Ayurvedic Pharma",
            "Purity Guaranteed, Heavy Metal Tested",
            "Redefining Clinical Outcomes"
          ].map((item, i) => (
            <span key={i} className="home-marquee-item">{item}<span className="home-marquee-sep" /></span>
          ))}
        </div>
      </section>

      {/* ===== TRUST STRIP: Animated stat orbs ===== */}
      <section className="hr2-trust-strip">
        <div className="hr2-trust-inner">
          <div className="hr2-trust-label">
            <span className="chip-pill">Trusted by Doctors</span>
            <h2 className="hr2-trust-heading">Clinically tested &amp; trusted<br />formulations</h2>
          </div>
          <div ref={statsRef} className="hr2-stat-orbs">
            {stats.map((stat, i) => (
              <div key={stat.label} className="hr2-orb">
                <div className="hr2-orb-icon"><stat.Icon /></div>
                <div className="hr2-orb-value">
                  {statCounts[i]}{stat.suffix}
                </div>
                <div className="hr2-orb-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hr2-bento-section" aria-label="Our core principles">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-start mb-8">
            {/* Header Column */}
            <div className="hr2-bento-header md:!text-left md:sticky md:top-24 m-0 p-0 text-left">
              <span className="chip-pill inline-block mb-4">Our Core Principles</span>
              <h2 className="hr2-bento-title text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mt-0">Designed for<br />precise clinical response</h2>
            </div>
            
            {/* Content Column */}
            <div className="flex flex-col justify-center pt-2">
              <div className="grid gap-8 md:grid-cols-1 md:gap-12">
                {pillars.map((pillar) => (
                  <div key={pillar.title} className="text-left">
                    <span className="inline-block px-3 py-1 text-xs font-bold tracking-wider uppercase rounded-full mb-3" style={{ color: pillar.accent, backgroundColor: `${pillar.accent}15` }}>
                      {pillar.tag}
                    </span>
                    <h3 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">{pillar.title}</h3>
                    <p className="text-lg text-slate-600">{pillar.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Rectangular Box */}
          <div className="text-left mt-10 p-8 bg-emerald-50/50 rounded-2xl border border-emerald-100 w-full max-w-6xl mx-auto">
            <span className="inline-block px-3 py-1 text-xs font-bold tracking-wider uppercase text-emerald-700 bg-emerald-100 rounded-full mb-3">The Extract Advantage</span>
            <h3 className="text-2xl md:text-3xl font-bold text-emerald-950 mb-3">Concentration for faster &amp; targeted relief</h3>
            <p className="text-lg text-emerald-800/80 mb-6 max-w-2xl">
              Our standardized extracts isolate the potent phytochemicals, ensuring consistent reliability that raw herbs simply cannot match.
            </p>
            <Link
              to="/why-eucrasia"
              className="inline-flex items-center gap-2 font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              See Why Eucrasia <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FEATURED KITS ===== */}
      <section className="hr2-kits-section">
        <div className="hr2-kits-header">
          <div>
            <span className="chip-pill">Featured Combo packs</span>
            <h2 className="hr2-kits-title">Curated for<br />holistic wellness</h2>
          </div>
          <Link to="/combo-packs" className="hr2-kits-view-all inline-flex items-center gap-2">
            View all combo packs <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>

        {featuredKits.length === 0 ? (
          <div className="hr2-kits-empty">
            <p>Wellness combo packs coming soon. <Link to="/combo-packs" className="text-emerald-700 underline">Explore combo packs</Link>.</p>
          </div>
        ) : (
          <div className="hr2-kits-grid">
            {featuredKits.map((kit, i) => (
              <FeaturedKitCard key={kit.id} kit={kit} i={i} />
            ))}
          </div>
        )}
      </section>

      {/* ===== CTA (bg image full-bleed) ===== */}
      <section
        className="relative overflow-hidden py-12"
        style={{
          backgroundImage: `url(${ctaImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute inset-0 bg-emerald-950/25" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-5xl px-6 py-8 text-center text-white">
          <Reveal>
            <motion.h2 variants={fadeUp} className="text-3xl font-semibold md:text-4xl max-w-3xl mx-auto leading-tight">
              Churning the sea of Ayurvedic knowledge to extract the best for consumers.
            </motion.h2>
            <motion.p variants={fadeUp} className="mt-4 text-base text-emerald-50/90 max-w-2xl mx-auto">
              Discover physician-preferred formulations designed for measurable health outcomes.
            </motion.p>
          </Reveal>
        </div>
      </section>

      {/* ===== TESTIMONIALS: horizontal stacked cards ===== */}
      <section className="hr2-testimonials-section">
        <div className="hr2-testimonials-header">
          <span className="chip-pill">Testimonials</span>
          <h2 className="hr2-testimonials-title">Trusted by those<br />who matter most</h2>
        </div>
        <div className="hr2-testimonials-grid">
          {testimonials.map((item, index) => (
            <motion.article
              key={item.name}
              className="hr2-testimonial-card"
              whileHover={{ y: -5, transition: { duration: 0.25 } }}
              itemScope
              itemType="https://schema.org/Review"
            >
              <div className="hr2-testimonial-quote-mark">"</div>
              <p className="hr2-testimonial-text">
                {testimonialQuotes[index % testimonialQuotes.length]}
              </p>
              <div className="hr2-testimonial-stars flex gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((i) => <StarIcon key={i} className="w-4 h-4 text-amber-400" />)}
              </div>
              <div className="hr2-testimonial-author">
                <div className="hr2-testimonial-avatar">
                  <img
                    src={testimonialImages[index % testimonialImages.length]}
                    alt={`${item.name}`}
                    className="hr2-testimonial-avatar-img"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div>
                  <div className="hr2-testimonial-name" itemProp="author" itemScope itemType="https://schema.org/Person">
                    <span itemProp="name">{item.name}</span>
                  </div>
                  <div className="hr2-testimonial-role">{item.role}</div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ===== EXPLORE MORE (internal links) ===== */}
      <section className="hr2-explore-section" aria-labelledby="explore-more">
        <div className="hr2-explore-inner">
          <h2 id="explore-more" className="hr2-explore-heading">Explore More</h2>
          <nav className="hr2-explore-grid" aria-label="Related pages">
            {[
              {
                to: "/about",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="hr2-explore-svg">
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  </svg>
                ),
                label: "About Eucrasia",
                sub: "Our story & research",
              },
              {
                to: "/why-eucrasia",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="hr2-explore-svg">
                    <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                ),
                label: "Why Eucrasia",
                sub: "Our difference",
              },
              {
                to: "/doctors",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="hr2-explore-svg">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                ),
                label: "D2D",
                sub: "Direct To Doctors",
              },
              {
                to: "/combo-packs",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="hr2-explore-svg">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                ),
                label: "Combo Packs",
                sub: "Daily wellness",
              },
              {
                to: "/blogs",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="hr2-explore-svg">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    <line x1="8" y1="7" x2="16" y2="7" />
                    <line x1="8" y1="11" x2="16" y2="11" />
                  </svg>
                ),
                label: "Blogs",
                sub: "Herbal research",
              },
            ].map((link) => (
              <Link key={link.to} to={link.to} className="hr2-explore-card">
                <span className="hr2-explore-icon">{link.icon}</span>
                <span className="hr2-explore-label">{link.label}</span>
                <span className="hr2-explore-sub">{link.sub}</span>
                <span className="hr2-explore-arrow"><ArrowRightIcon className="w-4 h-4" /></span>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* ===== FAQ: Split layout ===== */}
      <Suspense fallback={<div className="h-96" />}>
        <HomeFAQ />
      </Suspense>

    </main>
  );
};

const FeaturedKitCard = ({ kit, i }) => {
  const { addItem } = useCart();
  const [hoverIdx, setHoverIdx] = useState(0);
  const images = kit.carouselImages && kit.carouselImages.length > 0
    ? kit.carouselImages
    : [kit.image];

  return (
    <motion.article
      key={kit.id}
      className={`hr2-kit-card ${i === 0 ? "hr2-kit-card--featured" : ""}`}
      whileHover={{ y: -4, transition: { duration: 0.25 } }}
      onMouseLeave={() => setHoverIdx(0)}
    >
      <div className="hr2-kit-img-wrap relative">
        <img
          src={getOptimizedImageUrl(images[hoverIdx], "card")}
          alt={`${kit.title} - Ayurvedic wellness combo pack`}
          loading="lazy"
          decoding="async"
          className="hr2-kit-img"
          onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=Product+Image'; }}
        />
        {images.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
            {images.map((_, dotIdx) => (
              <span
                key={dotIdx}
                onMouseEnter={() => setHoverIdx(dotIdx)}
                className={`w-1.5 h-1.5 rounded-full border border-black/5 cursor-pointer transition-all duration-200 ${hoverIdx === dotIdx ? "bg-emerald-600 w-3" : "bg-white/80"
                  }`}
              />
            ))}
          </div>
        )}
      </div>
      <div className="hr2-kit-body">
        <h3 className="hr2-kit-name">{kit.title}</h3>
        <p className="hr2-kit-desc line-clamp-2">{kit.description}</p>
        <div className="hr2-kit-footer">
          <div className="hr2-kit-footer-top">
            <span className="hr2-kit-price">{displayPrice(kit.price)}</span>
            <span className="hr2-kit-stock text-sm text-slate-500">
              {(kit.stock ?? 0) === 0 ? "Out of stock" : `${kit.stock} in stock`}
            </span>
          </div>
          <div className="hr2-kit-actions">
            <Link to={`/product/${kit.id}`} className="hr2-kit-btn-secondary">
              Details
            </Link>
            <button
              type="button"
              className="hr2-kit-btn-primary"
              onClick={() => addItem(kit.id, kit)}
              disabled={(kit.stock ?? 0) === 0}
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default Home;
