import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { supabase } from "../supabaseClient";
import { displayPrice } from "../utils/priceUtils";
import { kits as localKits, withLocalKitImages } from "../data/kits";
import { updateSEO } from "../utils/seo";
import { loadTherapeuticIndex, hasTherapeuticIndex } from "../utils/therapeuticIndex";
import { CheckIcon } from "../components/Icons";
import { PACK_GROUPS, groupForProduct, packHref, unitFor } from "../data/packOptions";
import {
  ProductGallery, ProductSections, RelatedProducts, ProductSkeleton, ProductNotFound,
} from "./product/ProductParts";
import "./product/ProductPage.css";

const ASSURANCES = [
  "Purity Guaranteed, Heavy Metal Tested",
  "10x Concentrated Standardized Extracts",
  "Doctor-Trusted Formulations",
];

const splitBenefits = (b) => {
  if (!b) return [];
  if (Array.isArray(b)) return b;
  return String(b).split(/\s*[,·]\s*/).map((s) => s.trim()).filter(Boolean);
};

const mergeLocal = (data, local) => {
  if (!local) return data;
  if (!data) return local;
  const dbImg = data.image && data.image.includes("supabase.co");
  const dbCarousel = data.carouselImages?.length > 0 && data.carouselImages[0].includes("supabase.co");
  return {
    ...local,
    ...data,
    image: dbImg ? data.image : local.image || data.image,
    carouselImages: dbCarousel ? data.carouselImages : local.carouselImages || data.carouselImages,
  };
};

const KitProduct = () => {
  const { kitId } = useParams();
  const [params, setParams] = useSearchParams();
  // A single product (e.g. StressDIP Gel) opens its combo page with that pack selected
  const singleOf = groupForProduct(kitId);
  const redirectTo = singleOf && singleOf.groupId !== kitId ? packHref(kitId) : null;
  const targetId = redirectTo ? singleOf.groupId : kitId === "varicasia-kit" ? "varicasia-combo-pack" : kitId;
  const packOptions = PACK_GROUPS[targetId] || null;
  const [variants, setVariants] = useState({});
  const [kit, setKit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [others, setOthers] = useState([]);
  const [hasTi, setHasTi] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState("");
  const notifyTimeout = useRef(null);
  const { addItem } = useCart();

  const option = packOptions ? packOptions.find((o) => o.key === params.get("pack")) || packOptions[0] : null;
  const isSingle = Boolean(option && option.id !== targetId);
  // What the buy box sells: the combo itself, or the chosen single product
  const current = isSingle ? variants[option.id] || null : kit;

  const handleAddToCart = () => {
    if (!current) return;
    addItem(current.id, current);
    setNotifyMessage(`${current.title} added to cart`);
    if (notifyTimeout.current) clearTimeout(notifyTimeout.current);
    notifyTimeout.current = setTimeout(() => setNotifyMessage(""), 3000);
  };

  useEffect(() => () => clearTimeout(notifyTimeout.current), []);

  useEffect(() => {
    if (!kit) return undefined;
    const prevTitle = updateSEO(
      { title: `${kit.title} | Eucrasia Combo packs`, description: kit.description, keywords: `${kit.title}, ${kit.category}, herbal combo pack` },
      `/product/${kitId}`
    );
    return () => { document.title = prevTitle; };
  }, [kit, kitId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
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
        if (!cancelled) setKit(withLocalKitImages(mergeLocal(data, localKits.find((k) => k.id === targetId))));
      } catch (err) {
        console.error(err);
        if (!cancelled) setKit(localKits.find((k) => k.id === targetId) || null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    (async () => {
      const { data } = await supabase
        .from("products")
        .select("id, title, image, category, price")
        .eq("type", "kit")
        .neq("id", targetId);
      if (!cancelled && data) setOthers(data.map(withLocalKitImages));
    })();
    if (PACK_GROUPS[targetId]) {
      (async () => {
        const ids = PACK_GROUPS[targetId].map((o) => o.id).filter((id) => id !== targetId);
        const { data } = await supabase
          .from("products")
          .select("id, title, image, carouselImages, price, stock, details, description, benefits")
          .in("id", ids);
        if (!cancelled && data) setVariants(Object.fromEntries(data.map((r) => [r.id, r])));
      })();
    }
    loadTherapeuticIndex(targetId).then((ti) => { if (!cancelled) setHasTi(hasTherapeuticIndex(ti)); });
    return () => { cancelled = true; };
  }, [targetId]);

  if (redirectTo) return <Navigate to={redirectTo} replace />;
  if (loading) return <ProductSkeleton />;
  if (!kit) {
    return (
      <ProductNotFound
        title="Combo pack not found"
        body="The requested combo pack is not available in our database."
        to="/combo-packs"
        cta="Back to Combo packs"
      />
    );
  }

  const findDetail = (name) => {
    if (!Array.isArray(kit.details)) return null;
    return kit.details.find((d) => d.title && d.title.toLowerCase() === name) || null;
  };
  const singleIncludes = isSingle && current?.details?.find?.((d) => String(d.title).toLowerCase() === "includes")?.content;
  const includes = isSingle ? singleIncludes || [option.note] : findDetail("includes")?.content;
  const includesList = Array.isArray(includes) ? includes : includes ? [includes] : kit.includes || [];
  const subtitle = findDetail("subtitle")?.content || kit.subtitle;
  const sections = (kit.details || []).filter((d) => !["includes", "subtitle"].includes(String(d.title).toLowerCase()));
  const images = (isSingle && current ? [current.image, ...(current.carouselImages || [])] : [kit.image, ...(kit.carouselImages || [])])
    .filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const benefits = splitBenefits(isSingle && current?.benefits ? current.benefits : kit.benefits);
  const stock = current?.stock ?? 0;
  const outOfStock = !current || stock === 0;
  const price = current ? displayPrice(current.price) : "…";
  const buyTitle = current?.title || kit.title;
  const unit = current ? unitFor(current.id) : "";
  const choosePack = (key) => setParams(key === "combo" ? {} : { pack: key }, { replace: true, preventScrollReset: true });

  return (
    <div className="eu-page pp">
      {notifyMessage && <div className="pp-toast" role="status">{notifyMessage}. <Link to="/cart">View cart</Link></div>}

      <div className="eu-wrap">
        <nav aria-label="Breadcrumb">
          <ol className="eu-breadcrumb pp-crumbs">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/combo-packs">Combo packs</Link></li>
            <li><span aria-current="page">{kit.title}</span></li>
          </ol>
        </nav>
      </div>

      <div className="eu-wrap pp-top">
        <ProductGallery images={images} title={buyTitle} />

        <div className="pp-buy">
          {kit.category && <p className="eu-kicker">{kit.category}</p>}
          <h1 className="pp-title">{isSingle && current ? current.title : kit.title}</h1>
          {subtitle && !isSingle && <p className="pp-subtitle">{subtitle}</p>}
          {(isSingle && current?.description ? current.description : kit.description) && (
            <p className="eu-lead pp-desc">{isSingle && current?.description ? current.description : kit.description}</p>
          )}

          {benefits.length > 0 && (
            <ul className="eu-checklist pp-benefits">
              {benefits.slice(0, 8).map((b) => <li key={b}><CheckIcon className="eu-ico" /><span>{b}</span></li>)}
            </ul>
          )}

          <div className="pp-purchase">
            {packOptions && (
              <fieldset className="pp-packs">
                <legend className="pp-mini-title">Choose your pack</legend>
                <div className="pp-packs__opts">
                  {packOptions.map((o) => {
                    const row = o.id === targetId ? kit : variants[o.id];
                    const on = o.key === option.key;
                    return (
                      <label key={o.key} className={`pp-pack${on ? " is-on" : ""}`}>
                        <input type="radio" name="pack" value={o.key} checked={on} onChange={() => choosePack(o.key)} />
                        <span className="pp-pack__label">{o.label}</span>
                        <span className="pp-pack__note">{o.note}</span>
                        <span className="pp-pack__price">{row ? displayPrice(row.price).replace(/^MRP:\s*/i, "") : "…"}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}
            <div className="pp-price-row">
              <p className="pp-price">{price}{unit && <span className="pp-price__unit">{unit}</span>}</p>
              <p className={`pp-stock${outOfStock ? " is-out" : ""}`}>{!current ? "Loading…" : outOfStock ? "Out of stock" : `${stock} in stock`}</p>
            </div>
            <button type="button" className="eu-btn eu-btn--solid eu-btn--block pp-add" onClick={handleAddToCart} disabled={outOfStock}>
              {outOfStock ? "Out of stock" : "Add to cart"}
            </button>
            <div className="pp-secondary">
              <Link to="/contact" className="eu-link">Talk to our team</Link>
              {hasTi && <Link to={`/product/${kit.id}/therapeutic-index`} className="eu-link">Therapeutic Index</Link>}
            </div>
          </div>

          {includesList.length > 0 && (
            <div className="pp-includes">
              <h2 className="pp-mini-title">What’s inside</h2>
              <ul>{includesList.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          )}

          <ul className="pp-assure">
            {ASSURANCES.map((a) => <li key={a}><CheckIcon className="eu-ico" />{a}</li>)}
          </ul>
        </div>
      </div>

      {(sections.length > 0 || kit.dosage) && (
        <div className="eu-wrap pp-details">
          {kit.dosage && (
            <section className="pp-section" aria-labelledby="pp-dosage">
              <h2 id="pp-dosage" className="pp-section__title">Dosage</h2>
              <div className="pp-section__body"><p className="eu-body">{kit.dosage}</p></div>
            </section>
          )}
          <ProductSections sections={sections} />
        </div>
      )}

      <RelatedProducts
        title="Other combo packs"
        products={others}
        hrefFor={(p) => `/product/${p.id}`}
        footerLink={<Link to="/combo-packs" className="eu-link">View all combo packs</Link>}
      />

      {!outOfStock && (
        <div className="pp-mobilebar" aria-hidden="false">
          <div>
            <p className="pp-mobilebar__title">{buyTitle}</p>
            <p className="pp-mobilebar__price">{price}{unit && <span className="pp-price__unit">{unit}</span>}</p>
          </div>
          <button type="button" className="eu-btn eu-btn--solid eu-btn--sm" onClick={handleAddToCart}>Add to cart</button>
        </div>
      )}
    </div>
  );
};

export default KitProduct;
