import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import ParallaxSection from "../components/ParallaxSection";
import { useCart } from "../context/CartContext";
import { supabase } from "../supabaseClient";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { displayPrice } from "../utils/priceUtils";
import { kits as localKits } from "../data/kits";
import storeBgImage from "../assets/optimized/store bg.webp";
import "./Kits.css";
import { updateSEO } from "../utils/seo";

const LIST_COLUMNS = "id, title, image, carouselImages, category, price, description, stock, weight";

const KITS_SEO = {
  title: "Herbal Combo packs | Eucrasia",
  description: "Explore our collection of premium herbal combo packs for daily wellness, immune support, and holistic health. Direct purchase available.",
  keywords: "herbal combo packs, wellness combo packs, ayurvedic sets, natural health combo packs",
};

const Kits = () => {
  const [kits, setKits] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const [notifyMessage, setNotifyMessage] = useState("");
  const notifyTimeout = useRef(null);

  const handleAddToCart = (id, kit) => {
    addItem(id, kit);
    setNotifyMessage(`${kit.title} added to cart!`);
    if (notifyTimeout.current) clearTimeout(notifyTimeout.current);
    notifyTimeout.current = setTimeout(() => setNotifyMessage(""), 3000);
  };

  useEffect(() => {
    const prevTitle = updateSEO(KITS_SEO, "/combo-packs");
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    fetchKits();
  }, []);

  const fetchKits = async () => {
    try {
      const { getWithSWR } = await import("../utils/fetchCache");
      const cacheKey = "products:kits:v5";

      const fetchFromDb = async () => {
        const { data, error } = await supabase
          .from("products")
          .select(LIST_COLUMNS)
          .eq("type", "kit");
        if (error) throw error;

        const kitsFromDb = data || [];
        if (kitsFromDb.length > 0) {
          return kitsFromDb.map((db) => {
            const local = localKits.find((l) => l.id === db.id);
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
        return localKits;
      };

      const initialKits = await getWithSWR(cacheKey, fetchFromDb, (fresh) => {
        setKits(fresh);
      });
      if (initialKits) {
        setKits(initialKits);
      }
    } catch (err) {
      console.error(err);
      setKits(localKits);
    } finally {
      setLoading(false);
    }
  };

  // if (loading) {
  //   return (
  //     <div className="flex h-screen items-center justify-center">
  //       <div className="text-xl text-emerald-800">Loading Combo packs...</div>
  //     </div>
  //   );
  // }

  const featuredKit = kits.length > 0 ? kits[0] : null;

  return (
    <div className="kits-page bg-white text-slate-900">
      {notifyMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full bg-emerald-600 text-white text-sm font-semibold shadow-lg animate-fade-in transition-all">
          {notifyMessage}
        </div>
      )}
      <ParallaxSection
        backgroundImage={storeBgImage}
        strength={200}
        overlay="bg-emerald-950/55"
        className="min-h-[55vh]"
      >
        <div className="mx-auto flex min-h-[55vh] max-w-6xl flex-col justify-center px-6 py-20 text-white">
          <span className="chip-pill">E-commerce Combo packs</span>
          <h1 className="mt-6 text-4xl font-semibold md:text-5xl font-serif">
            Premium Ayurveda products for daily wellness
          </h1>
          <p className="mt-4 max-w-2xl text-base text-emerald-50/90">
            Safe Aids to improve quality of life
          </p>
        </div>
      </ParallaxSection>

      <section className="section-spacing mx-auto max-w-5xl px-6">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {kits.map((kit) => (
            <KitCard key={kit.id} kit={kit} addItem={handleAddToCart} />
          ))}
          {kits.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-500">
              No combo packs found. Please ensure products are synced in Admin Dashboard.
            </div>
          )}
        </div>
      </section>

      {featuredKit && (
        <section className="section-spacing mx-auto max-w-5xl px-6">
          <div className="card-base flex flex-col gap-5 p-6 md:flex-row md:items-center">
            <div className="h-56 w-full overflow-hidden rounded-2xl bg-emerald-50 md:w-64">
              <img
                src={getOptimizedImageUrl(featuredKit.image, "detail")}
                alt={`${featuredKit.title} hero`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <span className="chip-pill">Featured Combo pack</span>
              <h3 className="mt-4 text-2xl font-semibold">{featuredKit.title}</h3>
              <p className="mt-3 text-sm text-slate-600">
                {featuredKit.category} · {featuredKit.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-3 items-center">
                <span className="text-xs text-slate-500">
                  {(featuredKit.stock ?? 0) === 0 ? "Out of stock" : `${featuredKit.stock} in stock`}
                </span>
                <Link
                  to={`/product/${featuredKit.id}`}
                  className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-full bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors"
                >
                  View {featuredKit.title} details
                </Link>
                <button
                  type="button"
                  onClick={() => handleAddToCart(featuredKit.id, featuredKit)}
                  disabled={(featuredKit.stock ?? 0) === 0}
                  className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-full border border-emerald-200 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 transition-colors"
                >
                  Add to cart
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-full border border-emerald-200 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
                >
                  Talk to us
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

const KitCard = ({ kit, addItem }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const images = kit.carouselImages && kit.carouselImages.length > 0 
    ? kit.carouselImages 
    : [kit.image];

  return (
    <div className="card-base p-5" onMouseLeave={() => setActiveImageIndex(0)}>
      <div className="h-52 overflow-hidden rounded-2xl bg-white border border-slate-100 relative flex items-center justify-center p-4">
        <img
          src={getOptimizedImageUrl(images[activeImageIndex], "card")}
          alt={kit.title}
          loading="lazy"
          decoding="async"
          className="max-h-full max-w-full object-contain"
          onError={(e) => e.target.src = 'https://placehold.co/600x400?text=No+Image'}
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
      <h3 className="mt-6 text-xl font-semibold">{kit.title}</h3>
      <p className="mt-2 text-sm text-slate-600">{kit.category}</p>
      <p className="mt-1 text-sm text-emerald-700 line-clamp-2">{kit.description}</p>
      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-semibold text-emerald-900">
            {displayPrice(kit.price)}
          </span>
          <span className="text-xs text-slate-500">
            {(kit.stock ?? 0) === 0 ? "Out of stock" : `${kit.stock} in stock`}
          </span>
        </div>
      <div className="kit-card-actions">
        <Link
          to={`/product/${kit.id}`}
          className="kit-action-btn kit-btn-details"
        >
          Details
        </Link>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            addItem(kit.id, kit);
          }}
          disabled={(kit.stock ?? 0) === 0}
          className="kit-action-btn kit-btn-cart"
        >
          {(kit.stock ?? 0) === 0 ? "Out of stock" : "Add to Cart"}
        </button>
      </div>
      </div>
    </div>
  );
};

export default Kits;
