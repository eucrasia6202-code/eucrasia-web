import { useEffect, useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import ParallaxSection from "../components/ParallaxSection";
import { useCart } from "../context/CartContext";
import { supabase } from "../supabaseClient";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { displayPrice } from "../utils/priceUtils";
import { kits as localKits } from "../data/kits";
import storeBgImage from "../assets/optimized/store bg.webp";
import "./KitProduct.css";
import { updateSEO } from "../utils/seo";
import { loadTherapeuticIndex, hasTherapeuticIndex } from "../utils/therapeuticIndex";

const KitProduct = () => {
  const { kitId } = useParams();
  const [kit, setKit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const { addItem } = useCart();
  const [notifyMessage, setNotifyMessage] = useState("");
  const [hasTi, setHasTi] = useState(false);
  const notifyTimeout = useRef(null);

  const handleAddToCart = (id, product) => {
    addItem(id, product);
    setNotifyMessage(`${product.title} added to cart!`);
    if (notifyTimeout.current) clearTimeout(notifyTimeout.current);
    notifyTimeout.current = setTimeout(() => setNotifyMessage(""), 3000);
  };

  useEffect(() => {
    if (kit) {
      const prevTitle = updateSEO({
        title: `${kit.title} | Eucrasia Combo packs`,
        description: kit.description,
        keywords: `${kit.title}, ${kit.category}, herbal combo pack`
      }, `/product/${kitId}`);
      return () => { document.title = prevTitle; };
    }
  }, [kit, kitId]);

  useEffect(() => {
    fetchKit();
  }, [kitId]);

  useEffect(() => {
    let cancelled = false;
    const targetId = kitId === "varicasia-kit" ? "varicasia-combo-pack" : kitId;
    loadTherapeuticIndex(targetId).then((ti) => {
      if (!cancelled) setHasTi(hasTherapeuticIndex(ti));
    });
    return () => { cancelled = true; };
  }, [kitId]);

  const fetchKit = async () => {
    try {
      setLoading(true);
      const targetId = kitId === "varicasia-kit" ? "varicasia-combo-pack" : kitId;
      const { fetchWithCoalescing } = await import("../utils/fetchCache");
      const data = await fetchWithCoalescing(`product:v3:${targetId}`, async () => {
        const { data: result, error } = await supabase
          .from("products")
          .select("id, title, image, carouselImages, category, description, benefits, dosage, price, details, stock")
          .eq("id", targetId)
          .single();
        if (error) throw error;
        return result;
      });
      const local = localKits.find((k) => k.id === targetId);
      if (local && data) {
        const dbHasStoredImg = data.image && data.image.includes("supabase.co");
        const dbHasStoredCarousel = data.carouselImages && data.carouselImages.length > 0 && data.carouselImages[0].includes("supabase.co");
        setKit({
          ...local,
          ...data,
          image: dbHasStoredImg ? data.image : (local.image || data.image),
          carouselImages: dbHasStoredCarousel ? data.carouselImages : (local.carouselImages || data.carouselImages),
        });
      } else {
        setKit(data || local);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center text-emerald-800">Loading Product...</div>;
  }

  if (!kit) {
    return (
      <div className="kit-product-page bg-white text-slate-900">
        <section className="mx-auto max-w-7xl px-6 py-20 text-center">
          <h1 className="text-3xl font-semibold">Combo pack not found</h1>
          <p className="mt-3 text-sm text-slate-500">
            The requested combo pack is not available in our database.
          </p>
          <Link
            to="/combo-packs"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-emerald-700 px-5 py-2 text-xs font-semibold text-white"
          >
            Back to Combo packs
          </Link>
        </section>
      </div>
    );
  }

  // Helper to extract nested content from details JSON
  const getDetailContent = (title) => {
    // Assuming 'includes' was originally an array property in local data, but now it might be inside the details JSON array in DB
    // Logic: Search in 'details' array for item with matching title
    if (!kit.details || !Array.isArray(kit.details)) return [];
    const found = kit.details.find(d => d.title && d.title.toLowerCase() === title.toLowerCase());
    return found ? found.content : [];
  };

  const includes = getDetailContent('Includes');
  // If fallback fails, checking if 'includes' might handle string vs array if data structure varies
  const includesList = Array.isArray(includes) ? includes : (typeof includes === 'string' ? [includes] : []);

  const subtitle = getDetailContent('Subtitle');

  const images = kit ? [kit.image, ...(kit.carouselImages || [])].filter(Boolean) : [];

  return (
    <div className="kit-product-page bg-white text-slate-900">
      {notifyMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full bg-emerald-600 text-white text-sm font-semibold shadow-lg animate-fade-in transition-all">
          {notifyMessage}
        </div>
      )}
      <ParallaxSection
        backgroundImage={storeBgImage}
        strength={200}
        overlay="kit-hero-overlay"
        className="kit-hero"
      >
        <div className="kit-hero-content mx-auto max-w-7xl px-6 py-16 text-white">

          <div className="kit-hero-title">
            <span className="kit-product-tag">{kit.category}</span>
            <h1>{kit.title}</h1>
          </div>
          <p className="mt-4 text-emerald-50 opacity-90" style={{ fontSize: "1.05rem", fontWeight: "300" }}>{subtitle}</p>
          <p className="mt-3 max-w-2xl text-emerald-100 opacity-80" style={{ fontSize: "0.95rem" }}>
            {kit.description}
          </p>
          {hasTi && (
            <Link
              to={`/product/${kit.id}/therapeutic-index`}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-emerald-900 shadow-md transition hover:bg-emerald-50"
            >
              Therapeutic Index
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          )}
        </div>
      </ParallaxSection>

      <section className="kit-detail mx-auto max-w-7xl px-4 md:px-6 py-12">
        <div className="kit-detail-grid">
          <div className="kit-detail-main">
            <div className="kit-product-card">
              <div className="kit-product-image">
                <img
                  src={images[activeImageIndex] || kit.image}
                  alt={kit.title}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => e.target.src = 'https://placehold.co/600x400'}
                  className="kit-product-image-main"
                />
                {images.length > 1 && (
                  <div className="kit-thumbnails">
                    {images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIndex(idx)}
                        className={`kit-thumb-btn ${activeImageIndex === idx ? 'active' : ''}`}
                      >
                        <img src={imgUrl} alt={`${kit.title} thumbnail ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="kit-product-content">
                <h2>Combo pack details</h2>
                <p>{kit.description}</p>
                <div className="kit-product-meta">
                  <div>
                    <span className="kit-product-label">Benefits</span>
                    <p>{kit.benefits}</p>
                  </div>
                  <div>
                    <span className="kit-product-label">Included</span>
                    <ul>
                      {includesList.length > 0 ? (
                        includesList.map((item, idx) => <li key={idx}>{item}</li>)
                      ) : (
                        <li>See details below</li>
                      )}
                    </ul>
                  </div>
                </div>
                {kit.details?.length ? (
                  <div className="kit-product-sections">
                    {kit.details.map((section, index) => (
                      <div key={index} className="kit-product-section">
                        <h4>{section.title}</h4>
                        {Array.isArray(section.content) ? (
                          <ul>
                            {section.content.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        ) : (
                          <p>{section.content}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="kit-product-empty">
                    Additional details are available on request.
                  </p>
                )}
              </div>
            </div>
          </div>

          <aside className="kit-detail-aside">
            <div className="kit-product-panel kit-product-summary">
              <h3>Purchase</h3>
              <p>Premium combo pack curated for daily wellness.</p>
              <div className="kit-product-price">{displayPrice(kit.price)}</div>
              <p>
                {(kit.stock ?? 0) === 0 ? (
                  <span className="text-red-400 font-medium">Out of stock</span>
                ) : (
                  <span>{kit.stock} in stock</span>
                )}
              </p>
              <button
                className="kit-product-cta"
                type="button"
                onClick={() => handleAddToCart(kit.id, kit)}
                disabled={(kit.stock ?? 0) === 0}
              >
                Add to cart
              </button>
              <Link to="/contact" className="kit-product-link">
                Talk to our team
              </Link>
            </div>
            <div className="kit-product-panel">
              <h3>What’s inside</h3>
              <ul className="kit-product-mini-list">
                {includesList.length > 0 ? (
                  includesList.map((item, idx) => <li key={idx}>{item}</li>)
                ) : (
                  <li>Contact for contents</li>
                )}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default KitProduct;
