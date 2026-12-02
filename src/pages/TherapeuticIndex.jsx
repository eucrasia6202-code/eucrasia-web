import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { doctorProducts } from "../data/doctorProducts";
import { kits } from "../data/kits";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { updateSEO } from "../utils/seo";
import { buildTiTabs as buildTabs, getDefaultTherapeuticIndex, loadTherapeuticIndex } from "../utils/therapeuticIndex";
import { TabItems } from "../components/TherapeuticIndexContent";
import "./TherapeuticIndex.css";

const VARIANTS = {
  doctor: { local: doctorProducts, basePath: "/doctors", listLabel: "Doctors", listPath: "/doctors" },
  kit: { local: kits, basePath: "/product", listLabel: "Combo Packs", listPath: "/combo-packs" },
};

const TherapeuticIndex = ({ variant = "doctor" }) => {
  const { productId } = useParams();
  const config = VARIANTS[variant] || VARIANTS.doctor;
  const localProduct = config.local.find((p) => p.id === productId);

  const [dbProduct, setDbProduct] = useState(null);
  const [ti, setTi] = useState(() => getDefaultTherapeuticIndex(productId));
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const panelRef = useRef(null);
  const tocRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setTi(getDefaultTherapeuticIndex(productId));
    Promise.all([
      supabase
        .from("products")
        .select("id, title, image, category")
        .eq("id", productId)
        .maybeSingle()
        .then(({ data }) => data || null, () => null),
      loadTherapeuticIndex(productId),
    ]).then(([product, content]) => {
      if (cancelled) return;
      setDbProduct(product);
      setTi(content);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const product = useMemo(() => {
    if (!localProduct && !dbProduct) return null;
    const dbHasStoredImg = dbProduct?.image?.includes("supabase.co");
    return {
      ...(localProduct || {}),
      ...(dbProduct || {}),
      image: dbHasStoredImg ? dbProduct.image : localProduct?.image || dbProduct?.image,
    };
  }, [localProduct, dbProduct]);

  const sections = ti?.sections || [];
  const tabs = useMemo(() => buildTabs(ti?.sections || []), [ti]);
  const activeIndex = Math.max(0, tabs.findIndex((t) => t.id === activeId));
  const activeTab = tabs[activeIndex];
  const productPath = `${config.basePath}/${productId}`;
  const pageTitle = ti?.title || product?.title || "";

  useEffect(() => {
    if (!product) return;
    const prevTitle = updateSEO(
      {
        title: `${product.title} Therapeutic Index | Eucrasia`,
        description: product.description || product.title,
        keywords: `${product.title}, ${product.category || ""}, therapeutic index`,
      },
      `${productPath}/therapeutic-index`
    );
    return () => {
      document.title = prevTitle;
    };
  }, [product, productPath]);

  useEffect(() => {
    const fromHash = window.location.hash.slice(1);
    setActiveId(tabs.some((t) => t.id === fromHash) ? fromHash : tabs[0]?.id ?? null);
  }, [tabs]);

  useEffect(() => {
    const toc = tocRef.current;
    const btn = toc?.querySelector("button.is-active");
    if (!toc || !btn || toc.scrollWidth <= toc.clientWidth) return;
    toc.scrollTo({ left: btn.offsetLeft - (toc.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
  }, [activeId]);

  const selectTab = (id) => {
    setActiveId(id);
    window.history.replaceState(null, "", `#${id}`);
    const panel = panelRef.current;
    if (panel && panel.getBoundingClientRect().top < 90) {
      window.scrollTo({ top: panel.getBoundingClientRect().top + window.scrollY - 150, behavior: "smooth" });
    }
  };

  if (loading && !localProduct) {
    return (
      <div className="ti-page">
        <div className="ti-container">
          <div className="ti-skeleton ti-skeleton--hero" />
          <div className="ti-skeleton" />
          <div className="ti-skeleton" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="ti-page">
        <div className="ti-container ti-empty">
          <h1>Product not found</h1>
          <Link to={config.listPath} className="ti-btn ti-btn--primary">
            Back to {config.listLabel}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ti-page">
      {/* Breadcrumb */}
      <div className="ti-crumbs">
        <div className="ti-container ti-crumbs-inner">
          <Link to={config.listPath}>{config.listLabel}</Link>
          <span>/</span>
          <Link to={productPath}>{product.title}</Link>
          <span>/</span>
          <span className="ti-crumbs-current">Therapeutic Index</span>
        </div>
      </div>

      {/* Header */}
      <header className="ti-hero">
        <div className="ti-container ti-hero-inner">
          <div className="ti-hero-text">
            <span className="ti-chip">Therapeutic Index</span>
            <h1 className="ti-title">{pageTitle}</h1>
            {product.category && <p className="ti-category">{product.category}</p>}
            <div className="ti-hero-actions">
              <Link to={productPath} className="ti-btn ti-btn--ghost">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Back to product
              </Link>
              {sections.length > 0 && (
                <button type="button" className="ti-btn ti-btn--ghost" onClick={() => window.print()}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Print
                </button>
              )}
            </div>
          </div>
          {product.image && (
            <div className="ti-hero-img">
              <img src={getOptimizedImageUrl(product.image, "card")} alt={product.title} loading="eager" decoding="async" />
            </div>
          )}
        </div>
      </header>

      {sections.length === 0 ? (
        <div className="ti-container ti-empty">
          <p>Therapeutic index for this product will be available soon.</p>
          <Link to={productPath} className="ti-btn ti-btn--primary">Back to product</Link>
        </div>
      ) : (
        <div className="ti-container ti-layout">
          {tabs.length > 1 && (
            <nav ref={tocRef} className="ti-toc" aria-label="Therapeutic index sections">
              <span className="ti-toc-label">Contents</span>
              <ul role="tablist" aria-orientation="vertical">
                {tabs.map((tab) => (
                  <li key={tab.id}>
                    <button
                      type="button"
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={activeTab?.id === tab.id}
                      aria-controls="ti-panel"
                      onClick={() => selectTab(tab.id)}
                      className={activeTab?.id === tab.id ? "is-active" : ""}
                    >
                      {tab.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {activeTab && (
            <article
              ref={panelRef}
              id="ti-panel"
              role="tabpanel"
              aria-labelledby={`tab-${activeTab.id}`}
              className="ti-content"
            >
              <div key={activeTab.id} className="ti-panel-anim">
                <section className="ti-section">
                  <h2 className="ti-section-title">{activeTab.label}</h2>
                  <TabItems items={activeTab.items} />
                </section>

                {tabs.length > 1 && (
                  <div className="ti-pager">
                    {activeIndex > 0 ? (
                      <button type="button" className="ti-pager-btn" onClick={() => selectTab(tabs[activeIndex - 1].id)}>
                        <span className="ti-pager-dir">← Previous</span>
                        <span className="ti-pager-name">{tabs[activeIndex - 1].label}</span>
                      </button>
                    ) : <span />}
                    {activeIndex < tabs.length - 1 && (
                      <button type="button" className="ti-pager-btn ti-pager-btn--next" onClick={() => selectTab(tabs[activeIndex + 1].id)}>
                        <span className="ti-pager-dir">Next →</span>
                        <span className="ti-pager-name">{tabs[activeIndex + 1].label}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
};

export default TherapeuticIndex;
