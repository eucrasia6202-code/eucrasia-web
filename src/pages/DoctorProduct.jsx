import { useMemo, useState, useEffect, useRef } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import ParallaxSection from "../components/ParallaxSection";
import { doctorProducts } from "../data/doctorProducts";
import { supabase } from "../supabaseClient";
import { fetchWithCoalescing } from "../utils/fetchCache";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { displayPrice } from "../utils/priceUtils";
import "./DoctorProduct.css";
import { updateSEO } from "../utils/seo";

import clinicalBg from "../assets/optimized/clinical.webp";

const PRODUCT_DETAIL_COLUMNS =
  "id, title, image, carouselImages, category, description, benefits, dosage, price, details, expandable, stock";

const DoctorProduct = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [isLearnMoreOpen, setIsLearnMoreOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState(new Set());
  const [dbProduct, setDbProduct] = useState(null);
  const [loadingDb, setLoadingDb] = useState(true);
  const [isKitRedirect, setIsKitRedirect] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [ctaState, setCtaState] = useState("idle"); // idle | loading | sent
  const thumbnailRef = useRef(null);

  useEffect(() => {
    setActiveImageIndex(0);
    setImageLoaded(false);
  }, [productId]);

  // Scroll active thumbnail into view
  useEffect(() => {
    if (!thumbnailRef.current) return;
    const active = thumbnailRef.current.querySelector(".thumb-active");
    if (active) active.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeImageIndex]);

  // Keyboard navigation for gallery
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowLeft") setActiveImageIndex((i) => Math.max(0, i - 1));
      if (e.key === "ArrowRight")
        setActiveImageIndex((i) => Math.min((images?.length ?? 1) - 1, i + 1));
      if (e.key === "Escape") setIsZoomed(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  useEffect(() => {
    if (!productId) return;
    const fetchDb = async () => {
      const data = await fetchWithCoalescing(`product:v3:${productId}`, async () => {
        const { data: result } = await supabase
          .from("products")
          .select(`${PRODUCT_DETAIL_COLUMNS}, type`)
          .eq("id", productId)
          .maybeSingle();
        return result || null;
      });
      if (data?.type === 'kit') {
        setIsKitRedirect(true);
        navigate(`/product/${productId}`, { replace: true });
        return;
      }
      setDbProduct(data);
      setLoadingDb(false);
    };
    fetchDb();
  }, [productId, navigate]);

  const product = useMemo(() => {
    if (isKitRedirect) return null;
    const local = doctorProducts.find((item) => item.id === productId);
    if (!local && !dbProduct) return null;
    if (dbProduct && dbProduct.type && dbProduct.type !== 'doctor') return null;

    const dbHasStoredImg =
      dbProduct?.image && dbProduct.image.includes("supabase.co");
    const dbHasStoredCarousel =
      dbProduct?.carouselImages &&
      dbProduct.carouselImages.length > 0 &&
      dbProduct.carouselImages[0].includes("supabase.co");

    return {
      ...(local || {}),
      ...(dbProduct || {}),
      image: dbHasStoredImg
        ? dbProduct.image
        : local?.image || dbProduct?.image,
      carouselImages: dbHasStoredCarousel
        ? dbProduct.carouselImages
        : local?.carouselImages || dbProduct?.carouselImages,
    };
  }, [productId, dbProduct]);

  useEffect(() => {
    if (product) {
      const prevTitle = updateSEO(
        {
          title: `${product.title} | Eucrasia D2D`,
          description: product.description,
          keywords: `${product.title}, ${product.category}, practitioner supply`,
        },
        `/doctors/${productId}`
      );
      return () => {
        document.title = prevTitle;
      };
    }
  }, [product, productId]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return doctorProducts.filter(
      (item) => item.category === product.category && item.id !== product.id
    );
  }, [product]);

  const images = useMemo(() => {
    if (!product) return [];
    return [product.image, ...(product.carouselImages || [])].filter(Boolean);
  }, [product]);

  const hasDetails = Boolean(product?.details?.length);
  const hasExpandable = Boolean(product?.expandable?.length);
  const inStock = (product?.stock ?? 0) > 0;
  const lowStock = inStock && product.stock <= 5;

  const toggleExpand = (index) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const handleCta = () => {
    if (ctaState !== "idle") return;
    setCtaState("loading");
    setTimeout(() => setCtaState("sent"), 1800);
  };

  if (loadingDb && !doctorProducts.find((p) => p.id === productId)) {
    return (
      <div className="doctor-product-page">
        <div className="dp-skeleton">
          <div className="dp-skeleton-img" />
          <div className="dp-skeleton-content">
            <div className="dp-skeleton-line dp-skeleton-line--sm" />
            <div className="dp-skeleton-line dp-skeleton-line--lg" />
            <div className="dp-skeleton-line" />
            <div className="dp-skeleton-line dp-skeleton-line--sm" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="doctor-product-page bg-white text-slate-900">
        <section className="mx-auto max-w-5xl px-6 py-20 text-center">
          <div className="dp-not-found-icon">⌕</div>
          <h1 className="text-3xl font-semibold mt-4">Product not found</h1>
          <p className="mt-3 text-sm text-slate-500">
            The requested product is not available.
          </p>
          <Link to="/doctors" className="dp-back-btn-alt mt-6">
            ← Back to Doctors
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="doctor-product-page bg-white text-slate-900 pt-30">
      {/* ── Sticky breadcrumb bar ── */}
      <div className="dp-sticky-bar">
        <div className="dp-sticky-inner">
          <Link to="/doctors" className="dp-sticky-back">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Doctors
          </Link>
          <span className="dp-sticky-sep">/</span>
          <span className="dp-sticky-title">{product.title}</span>

        </div>
      </div>

      {/* ── Page header ── */}
      <div className="mx-auto max-w-5xl px-6">

        <div className="doctor-product-header-minimal mt-10">
          <span className="doctor-product-cat-tiny">{product.category}</span>
          <h1 className="doctor-product-main-title">{product.title}</h1>
          <div className="h-1 w-20 bg-emerald-600 mt-2" />
          <Link to={`/doctors/${product.id}/therapeutic-index`} className="dp-ti-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5v14zM4 19.5A2.5 2.5 0 006.5 22H20v-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Therapeutic Index
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </div>

      {/* ── Main grid ── */}
      <section className="doctor-product-grid mx-auto grid max-w-5xl gap-8 px-6 py-12 grid-cols-1 lg:grid-cols-[1.2fr_0.8fr]">
        {/* ── Main card ── */}
        <div className="doctor-product-card">

          {/* Image gallery */}
          <div className="dp-gallery">
            {/* Main image */}
            <div
              className={`dp-gallery-main ${isZoomed ? "dp-gallery-main--zoomed" : ""}`}
              onClick={() => setIsZoomed((z) => !z)}
              title={isZoomed ? "Click to exit zoom" : "Click to zoom"}
            >
              <img
                key={images[activeImageIndex]}
                src={images[activeImageIndex] || product.image}
                alt={product.title}
                loading="lazy"
                decoding="async"
                onLoad={() => setImageLoaded(true)}
                className={`dp-gallery-img ${imageLoaded ? "dp-gallery-img--loaded" : ""}`}
              />
              {!imageLoaded && <div className="dp-gallery-shimmer" />}
              <div className="dp-gallery-zoom-hint">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/>
                </svg>
                {isZoomed ? "Click to shrink" : "Click to zoom"}
              </div>

              {/* Prev / Next arrows */}
              {images.length > 1 && (
                <>
                  <button
                    className="dp-gallery-arrow dp-gallery-arrow--prev"
                    onClick={(e) => { e.stopPropagation(); setActiveImageIndex((i) => Math.max(0, i - 1)); setImageLoaded(false); }}
                    disabled={activeImageIndex === 0}
                    aria-label="Previous image"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    className="dp-gallery-arrow dp-gallery-arrow--next"
                    onClick={(e) => { e.stopPropagation(); setActiveImageIndex((i) => Math.min(images.length - 1, i + 1)); setImageLoaded(false); }}
                    disabled={activeImageIndex === images.length - 1}
                    aria-label="Next image"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>

                  {/* Dot indicators */}
                  <div className="dp-gallery-dots">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        className={`dp-gallery-dot ${idx === activeImageIndex ? "dp-gallery-dot--active" : ""}`}
                        onClick={(e) => { e.stopPropagation(); setActiveImageIndex(idx); setImageLoaded(false); }}
                        aria-label={`Image ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="dp-gallery-thumbs" ref={thumbnailRef}>
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setActiveImageIndex(idx); setImageLoaded(false); }}
                    className={`dp-gallery-thumb ${idx === activeImageIndex ? "thumb-active dp-gallery-thumb--active" : ""}`}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={imgUrl} alt={`${product.title} view ${idx + 1}`} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Content body */}
          <div className="doctor-product-content">
            <h2 className="text-xl font-semibold">Product details</h2>
            <p className="mt-3 text-sm text-slate-600">{product.description}</p>

            {/* Meta grid */}
            <div className="doctor-product-meta">
              <div>
                <span className="doctor-product-label">Benefits</span>
                <p>{product.benefits}</p>
              </div>
              <div>
                <span className="doctor-product-label">Dosage</span>
                <p>{product.dosage}</p>
              </div>
              <div>
                <span className="doctor-product-label">Price</span>
                <p className="dp-price">{displayPrice(product.price)}</p>
              </div>

            </div>

            {/* Detail sections */}
            {product.details?.length ? (
              <div className="doctor-product-sections">
                {product.details
                  .filter((s) => !s.title.toLowerCase().includes("dosage"))
                  .map((section) => (
                    <div key={section.title} className="doctor-product-section">
                      <h4>{section.title}</h4>
                      {Array.isArray(section.content) ? (
                        <ul>
                          {section.content.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>{section.content}</p>
                      )}
                    </div>
                  ))}
              </div>
            ) : (
              <p className="doctor-product-empty">
                Additional details are available on request.
              </p>
            )}

            {/* Expandable learn more */}
            {hasExpandable && (
              <div className="doctor-product-expandable">
                <button
                  className={`doctor-product-expandable-toggle-btn ${isLearnMoreOpen ? "doctor-product-expandable-toggle-btn--open" : ""}`}
                  onClick={() => setIsLearnMoreOpen(!isLearnMoreOpen)}
                >
                  <h3 className="doctor-product-expandable-heading">Learn more</h3>
                  <span className="doctor-product-expandable-chevron">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </button>

                <div className={`doctor-product-expandable-wrapper ${isLearnMoreOpen ? "doctor-product-expandable-wrapper--open" : ""}`}>
                  <div className="doctor-product-expandable-list">
                    {product.expandable
                      .filter((s) => !s.title.toLowerCase().includes("dosage"))
                      .map((item, index) => {
                        const isOpen = expandedSections.has(index);
                        return (
                          <div
                            key={item.title}
                            className={`doctor-product-expandable-item ${isOpen ? "doctor-product-expandable-item--open" : ""}`}
                          >
                            <div className="doctor-product-expandable-header">
                              <h4 className="doctor-product-expandable-title">{item.title}</h4>
                              <button
                                type="button"
                                className="doctor-product-expandable-btn"
                                onClick={() => toggleExpand(index)}
                                aria-expanded={isOpen}
                                aria-controls={`expand-content-${product.id}-${index}`}
                                id={`expand-trigger-${product.id}-${index}`}
                              >
                                {isOpen ? "Show less" : "Read more"}
                              </button>
                            </div>
                            <p className="doctor-product-expandable-summary">{item.summary}</p>
                            <div
                              id={`expand-content-${product.id}-${index}`}
                              className="doctor-product-expandable-content"
                              role="region"
                              aria-labelledby={`expand-trigger-${product.id}-${index}`}
                            >
                              <p>{item.content}</p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Sidebar ── */}
        <aside className="doctor-product-side">

          {/* Category + Related */}
          <div className="doctor-product-panel">
            <h3 className="text-lg font-semibold">Category</h3>
            <p className="mt-2 text-sm text-slate-600">{product.category}</p>
            {relatedProducts.length ? (
              <div className="doctor-product-related">
                <span className="doctor-product-label">Related products</span>
                <ul className="doctor-product-related-list">
                  {relatedProducts.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/doctors/${item.id}`}
                        className="doctor-product-related-link"
                      >
                        <span className="doctor-product-related-thumb">
                          <img
                            src={getOptimizedImageUrl(item.image, "card")}
                            alt={item.title}
                            loading="lazy"
                            decoding="async"
                          />
                        </span>
                        <span>{item.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="doctor-product-empty">
                No related products for this category yet.
              </p>
            )}
            <Link to="/doctors" className="doctor-product-link">
              View other products
            </Link>
          </div>

          {/* Doctor-only CTA panel */}
          <div className="doctor-product-panel dp-cta-panel">
            <div className="dp-cta-badge">Rx Only</div>
            <h3 className="text-lg font-semibold">Doctor only</h3>
            <p className="mt-2 text-sm">
              These products are used after doctor consultation and prescription.
              Not sold on the public store.
            </p>

            <button
              className={`doctor-product-cta dp-cta-btn--${ctaState}`}
              type="button"
              onClick={handleCta}
              disabled={ctaState !== "idle"}
            >
              {ctaState === "idle" && "Request via Doctor"}
              {ctaState === "loading" && (
                <span className="dp-cta-spinner">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round"/>
                  </svg>
                  Sending…
                </span>
              )}
              {ctaState === "sent" && (
                <span className="dp-cta-sent">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
                    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Request sent!
                </span>
              )}
            </button>

            {!hasDetails && (
              <div className="doctor-product-note">
                <p>
                  These products are not for sale on the e-commerce site. They
                  are used only after doctor consultation and prescription.
                </p>
                <span className="doctor-product-label">
                  Each product should include
                </span>
                <ul className="doctor-product-note-list">
                  <li>Product image</li>
                  <li>Description</li>
                  <li>Benefits</li>
                  <li>Dosage / Quantity</li>
                  <li>Price</li>
                </ul>
              </div>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
};

export default DoctorProduct;