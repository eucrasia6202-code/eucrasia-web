import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { supabase } from "../supabaseClient";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { displayPrice } from "../utils/priceUtils";
import { kits as localKits, withLocalKitImages } from "../data/kits";
import { updateSEO } from "../utils/seo";
import { CheckIcon } from "../components/Icons";
import { packHref, unitFor } from "../data/packOptions";
import storeBgImage from "../assets/optimized/store bg.webp";
import "./Kits.css";

const LIST_COLUMNS = "id, title, image, carouselImages, category, type, price, description, benefits, stock, weight";

const VIEWS = [
  { key: "all", label: "All products" },
  { key: "combo", label: "Combo packs" },
  { key: "single", label: "Single products" },
];

const KITS_SEO = {
  title: "Herbal Combo packs | Eucrasia",
  description:
    "Explore our collection of premium herbal combo packs for daily wellness, immune support, and holistic health. Direct purchase available.",
  keywords: "herbal combo packs, wellness combo packs, ayurvedic sets, natural health combo packs",
};

const ASSURANCES = [
  { title: "Purity Guaranteed, Heavy Metal Tested", text: "Screened for heavy metals, pesticides, and microbial contaminants." },
  { title: "10x Concentrated Standardized Extracts", text: "10x more concentrated than raw herbs for rapid onset." },
  { title: "Doctor-Trusted Formulations", text: "Every formulation is validated by real-world practitioner feedback." },
];

const splitBenefits = (b) => {
  if (!b) return [];
  if (Array.isArray(b)) return b;
  return String(b).split(/\s*[,·]\s*/).map((s) => s.trim()).filter(Boolean);
};

const mergeKits = (rows) => rows.map((db) => withLocalKitImages(mergeOne(db)));

const mergeOne = (db) => {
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

const Kits = () => {
  const [kits, setKits] = useState([]);
  const [params, setParams] = useSearchParams();
  const view = VIEWS.some((v) => v.key === params.get("view")) ? params.get("view") : "all";
  const isSingle = (k) => k.type === "single";
  const shown = kits.filter((k) => (view === "all" ? true : view === "single" ? isSingle(k) : !isSingle(k)));
  const [loading, setLoading] = useState(true);
  const [notifyMessage, setNotifyMessage] = useState("");
  const notifyTimeout = useRef(null);
  const { addItem } = useCart();

  const handleAddToCart = (kit) => {
    addItem(kit.id, kit);
    setNotifyMessage(`${kit.title} added to cart`);
    if (notifyTimeout.current) clearTimeout(notifyTimeout.current);
    notifyTimeout.current = setTimeout(() => setNotifyMessage(""), 3000);
  };

  useEffect(() => () => clearTimeout(notifyTimeout.current), []);

  useEffect(() => {
    const prevTitle = updateSEO(KITS_SEO, "/combo-packs");
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { getWithSWR } = await import("../utils/fetchCache");
        const fetchFromDb = async () => {
          const { data, error } = await supabase.from("products").select(LIST_COLUMNS).in("type", ["kit", "single"]);
          if (error) throw error;
          return data?.length ? mergeKits(data) : localKits;
        };
        const initial = await getWithSWR("products:kits:v16", fetchFromDb, (fresh) => { if (!cancelled) setKits(fresh); });
        if (!cancelled && initial) setKits(initial);
      } catch (err) {
        console.error(err);
        if (!cancelled) setKits(localKits);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="eu-page kl">
      {notifyMessage && <div className="pp-toast kl-toast" role="status">{notifyMessage}. <Link to="/cart">View cart</Link></div>}

      <section className="kl-intro" style={{ backgroundImage: `url(${storeBgImage})` }}>
        <div className="eu-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="eu-breadcrumb kl-crumbs">
              <li><Link to="/">Home</Link></li>
              <li><span aria-current="page">Combo packs</span></li>
            </ol>
          </nav>
          <h1 className="eu-h1 kl-title">Premium Ayurveda products for daily wellness</h1>
          <p className="eu-lead kl-lead">Safe Aids to improve quality of life</p>
          {!loading && kits.length > 0 && (
            <p className="kl-count">{kits.length} {kits.length === 1 ? "product" : "products"} available to order online</p>
          )}
        </div>
      </section>

      <section className="eu-sec kl-list" aria-label="Combo packs">
        <div className="eu-wrap">
          {loading && kits.length === 0 ? (
            <div className="kl-grid" aria-busy="true">
              {[0, 1].map((i) => <div key={i} className="kl-skel" />)}
            </div>
          ) : kits.length === 0 ? (
            <div className="kl-empty">
              <h2 className="eu-h3">New combo packs are on the way</h2>
              <p className="eu-body">Talk to our team for availability in the meantime.</p>
              <Link to="/contact" className="eu-btn eu-btn--solid">Talk to us</Link>
            </div>
          ) : (
            <>
              <div className="kl-views" role="tablist" aria-label="Filter products">
                {VIEWS.map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    role="tab"
                    aria-selected={view === v.key}
                    className={`kl-view${view === v.key ? " is-on" : ""}`}
                    onClick={() => setParams(v.key === "all" ? {} : { view: v.key }, { replace: true, preventScrollReset: true })}
                  >
                    {v.label}
                    <span className="kl-view__n">{v.key === "all" ? kits.length : kits.filter((k) => (v.key === "single" ? isSingle(k) : !isSingle(k))).length}</span>
                  </button>
                ))}
              </div>
              <ul className="kl-grid">
                {shown.map((kit) => <KitCard key={kit.id} kit={kit} onAdd={handleAddToCart} />)}
              </ul>
            </>
          )}
        </div>
      </section>

      <section className="eu-sec eu-sec--mint" aria-labelledby="kl-why">
        <div className="eu-wrap kl-why">
          <div>
            <h2 id="kl-why" className="eu-h2">Caplets and gel, working together</h2>
            <p className="eu-body">
              Each combo pack pairs Ayurvedic caplets taken from within with a gel applied on the skin, so relief
              works from inside and outside at the same time.
            </p>
            <Link to="/why-eucrasia" className="eu-link">See Why Eucrasia</Link>
          </div>
          <dl className="kl-assure">
            {ASSURANCES.map((a) => (
              <div key={a.title}>
                <dt><CheckIcon className="eu-ico" />{a.title}</dt>
                <dd>{a.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="eu-cta" aria-label="Talk to our team">
        <div className="eu-wrap eu-cta__grid">
          <div>
            <p className="eu-cta__title">Not sure which combo pack is right for you?</p>
            <p className="eu-cta__sub">Talk to our team, or ask your Ayurvedic physician about our D2D range.</p>
          </div>
          <div className="eu-cta__actions">
            <Link to="/contact" className="eu-btn eu-btn--light">Talk to us</Link>
            <Link to="/doctors" className="eu-btn eu-btn--line kl-cta-line">D2D range</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const KitCard = ({ kit, onAdd }) => {
  const images = [kit.image, ...(kit.carouselImages || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const [active, setActive] = useState(0);
  const outOfStock = (kit.stock ?? 0) === 0;
  const benefits = splitBenefits(kit.benefits).slice(0, 3);

  return (
    <li className="kl-card">
      <Link to={packHref(kit.id)} className="kl-card__img" aria-label={`${kit.title} details`}>
        <img src={getOptimizedImageUrl(images[active] || kit.image, "card")} alt="" loading="lazy" decoding="async" />
      </Link>
      {images.length > 1 && (
        <div className="kl-card__thumbs" role="group" aria-label={`${kit.title} photos`}>
          {images.slice(0, 4).map((src, i) => (
            <button
              key={src + i}
              type="button"
              className={`kl-card__thumb${i === active ? " is-active" : ""}`}
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === active}
            >
              <img src={getOptimizedImageUrl(src, "thumbnail")} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <div className="kl-card__body">
        {kit.category && <p className="kl-card__cat">{kit.category}</p>}
        <h2 className="kl-card__title"><Link to={packHref(kit.id)}>{kit.title}</Link></h2>
        {kit.description && <p className="kl-card__desc">{kit.description}</p>}
        {benefits.length > 0 && (
          <ul className="eu-checklist kl-card__benefits">
            {benefits.map((b) => <li key={b}><CheckIcon className="eu-ico" /><span>{b}</span></li>)}
          </ul>
        )}
        <div className="kl-card__buy">
          <div>
            <p className="kl-card__price">{displayPrice(kit.price)}{unitFor(kit.id) && <span className="pp-price__unit">{unitFor(kit.id)}</span>}</p>
            <p className={`kl-card__stock${outOfStock ? " is-out" : ""}`}>{outOfStock ? "Out of stock" : `${kit.stock} in stock`}</p>
          </div>
          <div className="kl-card__actions">
            <button type="button" className="eu-btn eu-btn--solid" onClick={() => onAdd(kit)} disabled={outOfStock}>
              Add to cart
            </button>
            <Link to={packHref(kit.id)} className="eu-btn eu-btn--line">Details</Link>
          </div>
        </div>
      </div>
    </li>
  );
};

export default Kits;
