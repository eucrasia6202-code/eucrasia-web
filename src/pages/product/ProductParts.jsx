import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getOptimizedImageUrl } from "../../utils/imageUrl";
import { displayPrice } from "../../utils/priceUtils";
import { CheckIcon } from "../../components/Icons";

/* Gallery: main image + thumbnails, arrow-key friendly */
export const ProductGallery = ({ images, title }) => {
  const [active, setActive] = useState(0);
  const [ratio, setRatio] = useState(null);
  useEffect(() => { setActive(0); setRatio(null); }, [images.join("|")]);
  const count = images.length;
  const go = (d) => setActive((i) => (i + d + count) % count);

  return (
    <div className="pp-gallery">
      <div
        className="pp-gallery__main"
        style={ratio ? { aspectRatio: ratio } : undefined}
        tabIndex={count > 1 ? 0 : -1}
        aria-label={count > 1 ? `${title} photos, use arrow keys to browse` : undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
      >
        <img
          key={images[active]}
          src={getOptimizedImageUrl(images[active], "detail")}
          alt={`${title}${count > 1 ? ` — photo ${active + 1} of ${count}` : ""}`}
          decoding="async"
          onLoad={(e) => {
            if (active !== 0 || ratio) return;
            const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
            const r = w && h ? w / h : 0;
            // match the first photo's shape, within sensible limits
            if (r >= 1 && r <= 1.8) setRatio(`${w} / ${h}`);
          }}
        />
        {count > 1 && (
          <>
            <button type="button" className="pp-gallery__arrow pp-gallery__arrow--prev" onClick={() => go(-1)} aria-label="Previous photo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" className="pp-gallery__arrow pp-gallery__arrow--next" onClick={() => go(1)} aria-label="Next photo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <span className="pp-gallery__count" aria-hidden="true">{active + 1} / {count}</span>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="pp-gallery__thumbs" role="group" aria-label={`${title} photos`}>
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              className={`pp-gallery__thumb${i === active ? " is-active" : ""}`}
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
  );
};

/* Long-form detail sections from the product's `details` JSON */
const isTagList = (items) =>
  items.length >= 6 && items.every((t) => typeof t === "string" && t.length <= 42);

const SectionBody = ({ section }) => {
  const items = Array.isArray(section.content) ? section.content : null;
  if (!items) return <p className="eu-body">{section.content}</p>;
  if (isTagList(items)) return <ul className="pp-tags">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
  if (/highlight|benefit|why choose/i.test(section.title)) {
    return (
      <ul className="eu-checklist pp-list">
        {items.map((t, j) => <li key={j}><CheckIcon className="eu-ico" /><span>{t}</span></li>)}
      </ul>
    );
  }
  // A composition list can open with a lead line ("Each one gram film coated caplet contains…")
  const lead = /^each\b/i.test(items[0] || "") ? items[0] : null;
  const rest = lead ? items.slice(1) : items;
  return (
    <>
      {lead && <p className="eu-body pp-lead">{lead}</p>}
      <ul className="pp-bullets">{rest.map((t, j) => <li key={j}>{t}</li>)}</ul>
    </>
  );
};

const OPEN_COUNT = 3;

export const ProductSections = ({ sections }) => {
  if (!sections?.length) return null;
  const open = sections.slice(0, OPEN_COUNT);
  const folded = sections.slice(OPEN_COUNT);
  return (
    <div className="pp-sections">
      {open.map((section, i) => (
        <section key={`${section.title}-${i}`} className="pp-section" aria-labelledby={`pp-sec-${i}`}>
          <h2 id={`pp-sec-${i}`} className="pp-section__title">{section.title}</h2>
          <div className="pp-section__body"><SectionBody section={section} /></div>
        </section>
      ))}
      {folded.length > 0 && (
        <div className="pp-folds">
          {folded.map((section, i) => (
            <details key={`${section.title}-${i}`} className="pp-fold">
              <summary><h2 className="pp-section__title">{section.title}</h2></summary>
              <div className="pp-fold__body"><SectionBody section={section} /></div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
};

/* Related products strip */
export const RelatedProducts = ({ title, products, hrefFor, footerLink }) => {
  if (!products?.length) return null;
  return (
    <section className="eu-sec eu-sec--mint pp-related" aria-labelledby="pp-related-title">
      <div className="eu-wrap">
        <div className="eu-sechead eu-sechead--row">
          <h2 id="pp-related-title" className="eu-h2">{title}</h2>
          {footerLink}
        </div>
        <ul className="pp-related__grid">
          {products.map((p) => (
            <li key={p.id}>
              <Link to={hrefFor(p)} className="pp-card">
                <span className="pp-card__img">
                  <img src={getOptimizedImageUrl(p.image, "card")} alt="" loading="lazy" />
                </span>
                {p.category && <span className="pp-card__cat">{p.category}</span>}
                <span className="pp-card__title">{p.title}</span>
                {p.price && <span className="pp-card__price">{displayPrice(p.price)}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export const ProductSkeleton = () => (
  <div className="eu-page pp" aria-busy="true" aria-label="Loading product">
    <div className="eu-wrap pp-top">
      <div className="pp-skel pp-skel--img" />
      <div>
        <div className="pp-skel pp-skel--sm" />
        <div className="pp-skel pp-skel--lg" />
        <div className="pp-skel" />
        <div className="pp-skel" />
        <div className="pp-skel pp-skel--sm" />
      </div>
    </div>
  </div>
);

export const ProductNotFound = ({ title, body, to, cta }) => (
  <div className="eu-page pp">
    <section className="eu-wrap pp-notfound">
      <h1 className="eu-h2">{title}</h1>
      <p className="eu-body">{body}</p>
      <Link to={to} className="eu-btn eu-btn--solid">{cta}</Link>
    </section>
  </div>
);
