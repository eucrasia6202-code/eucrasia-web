import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { doctorProducts } from "../data/doctorProducts";
import { supabase } from "../supabaseClient";
import { fetchWithCoalescing } from "../utils/fetchCache";
import { displayPrice } from "../utils/priceUtils";
import { updateSEO } from "../utils/seo";
import {
  ProductGallery, ProductSections, RelatedProducts, ProductSkeleton, ProductNotFound,
} from "./product/ProductParts";
import "./product/ProductPage.css";

const PRODUCT_DETAIL_COLUMNS =
  "id, title, image, carouselImages, category, description, benefits, dosage, price, details, expandable, stock";

const CLINIC_EMAIL = "care@eucrasia.com";
const CLINIC_PHONE = "+919392485250";

const mergeLocal = (local, db) => {
  if (!local && !db) return null;
  const dbImg = db?.image && db.image.includes("supabase.co");
  const dbCarousel = db?.carouselImages?.length > 0 && db.carouselImages[0].includes("supabase.co");
  return {
    ...(local || {}),
    ...(db || {}),
    image: dbImg ? db.image : local?.image || db?.image,
    carouselImages: dbCarousel ? db.carouselImages : local?.carouselImages || db?.carouselImages,
  };
};

const splitBenefits = (b) => {
  if (!b) return [];
  if (Array.isArray(b)) return b;
  return String(b).split(/\s*[,·]\s*/).map((s) => s.trim()).filter(Boolean);
};

const DoctorProduct = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [dbProduct, setDbProduct] = useState(null);
  const [loadingDb, setLoadingDb] = useState(true);
  const [isKitRedirect, setIsKitRedirect] = useState(false);
  const [allDoctor, setAllDoctor] = useState([]);

  useEffect(() => {
    if (!productId) return undefined;
    let cancelled = false;
    setLoadingDb(true);
    (async () => {
      const data = await fetchWithCoalescing(`product:v3:${productId}`, async () => {
        const { data: result } = await supabase
          .from("products")
          .select(`${PRODUCT_DETAIL_COLUMNS}, type`)
          .eq("id", productId)
          .maybeSingle();
        return result || null;
      });
      if (cancelled) return;
      if (data?.type === "kit") {
        setIsKitRedirect(true);
        navigate(`/product/${productId}`, { replace: true });
        return;
      }
      setDbProduct(data);
      setLoadingDb(false);
    })();
    (async () => {
      const { data } = await supabase.from("products").select("id, title, image, category").eq("type", "doctor");
      if (!cancelled && data) setAllDoctor(data);
    })();
    return () => { cancelled = true; };
  }, [productId, navigate]);

  const product = useMemo(() => {
    if (isKitRedirect) return null;
    if (dbProduct && dbProduct.type && dbProduct.type !== "doctor") return null;
    return mergeLocal(doctorProducts.find((p) => p.id === productId), dbProduct);
  }, [productId, dbProduct, isKitRedirect]);

  useEffect(() => {
    if (!product) return undefined;
    const prevTitle = updateSEO(
      { title: `${product.title} | Eucrasia D2D`, description: product.description, keywords: `${product.title}, ${product.category}, practitioner supply` },
      `/doctors/${productId}`
    );
    return () => { document.title = prevTitle; };
  }, [product, productId]);

  const related = useMemo(() => {
    if (!product) return [];
    const pool = (allDoctor.length ? allDoctor : doctorProducts).filter((p) => p.id !== product.id);
    const same = pool.filter((p) => p.category === product.category);
    const rest = pool.filter((p) => p.category !== product.category);
    return [...same, ...rest].slice(0, 4);
  }, [product, allDoctor]);

  if (loadingDb && !doctorProducts.find((p) => p.id === productId)) return <ProductSkeleton />;
  if (!product) {
    return (
      <ProductNotFound
        title="Product not found"
        body="The requested product is not available."
        to="/doctors"
        cta="Back to the D2D range"
      />
    );
  }

  const images = [product.image, ...(product.carouselImages || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const details = (product.details || []).filter((s) => s?.title && !s.title.toLowerCase().includes("dosage"));
  const packing = details.find((s) => s.title.toLowerCase() === "packing");
  const sections = details.filter((s) => s !== packing);
  const learnMore = (product.expandable || []).filter((s) => s?.title && !s.title.toLowerCase().includes("dosage"));
  const indications = String(product.description || "").replace(/^Indications:\s*/i, "");
  const isIndications = /^Indications:/i.test(product.description || "");
  const benefits = splitBenefits(product.benefits);
  const price = product.price ? displayPrice(product.price) : null;

  const mailSubject = encodeURIComponent(`D2D request: ${product.title}`);
  const mailBody = encodeURIComponent(
    `Hello Eucrasia clinical team,\n\nI would like to request ${product.title}.\n\nName:\nClinic / hospital:\nRegistration number:\nCity:\nQuantity:\nPhone:\n`
  );

  const specs = [
    isIndications && indications ? { label: "Indications", value: indications } : null,
    product.dosage ? { label: "Dosage", value: product.dosage } : null,
    packing ? { label: "Packing", value: Array.isArray(packing.content) ? packing.content.join(", ") : packing.content } : null,
    price ? { label: "Price", value: price } : null,
  ].filter(Boolean);

  return (
    <div className="eu-page pp pp--doctor">
      <div className="eu-wrap">
        <nav aria-label="Breadcrumb">
          <ol className="eu-breadcrumb pp-crumbs">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/doctors">D2D</Link></li>
            {product.category && <li><span>{product.category}</span></li>}
            <li><span aria-current="page">{product.title}</span></li>
          </ol>
        </nav>
      </div>

      <div className="eu-wrap pp-top">
        <ProductGallery images={images} title={product.title} />

        <div className="pp-buy">
          <p className="eu-kicker">{product.category || "D2D range"}</p>
          <h1 className="pp-title">{product.title}</h1>
          {!isIndications && product.description && <p className="eu-lead pp-desc">{product.description}</p>}

          {specs.length > 0 && (
            <dl className="pp-specs">
              {specs.map((s) => (
                <div key={s.label} className="pp-specs__row">
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {benefits.length > 0 && (
            <ul className="pp-tags pp-tags--soft" aria-label="Key actions">
              {benefits.map((b) => <li key={b}>{b}</li>)}
            </ul>
          )}

          <div className="pp-rx">
            <p className="pp-rx__badge">Prescription only</p>
            <h2 className="pp-rx__title">For registered practitioners</h2>
            <p className="pp-rx__text">
              These products are used after doctor consultation and prescription. Not sold on the public store.
            </p>
            <div className="pp-rx__actions">
              <a className="eu-btn eu-btn--solid" href={`mailto:${CLINIC_EMAIL}?subject=${mailSubject}&body=${mailBody}`}>
                Request by email
              </a>
              <a className="eu-btn eu-btn--line" href={`tel:${CLINIC_PHONE}`}>Call +91 93924 85250</a>
            </div>
            <p className="pp-rx__note">
              Prefer a form? <Link to="/contact" className="eu-link">Contact our clinical team</Link>
            </p>
          </div>

          <div className="pp-secondary">
            <Link to={`/doctors/${product.id}/therapeutic-index`} className="eu-btn eu-btn--line eu-btn--sm">
              Read the Therapeutic Index
            </Link>
          </div>
        </div>
      </div>

      {(sections.length > 0 || learnMore.length > 0) && (
        <div className="eu-wrap pp-details">
          <ProductSections sections={sections} />
          {learnMore.length > 0 && (
            <section className="pp-section" aria-labelledby="pp-learn">
              <h2 id="pp-learn" className="pp-section__title">Learn more</h2>
              <div className="pp-section__body eu-faq">
                {learnMore.map((item) => (
                  <details key={item.title}>
                    <summary>{item.title}</summary>
                    <div>
                      {item.summary && <p className="pp-learn__summary">{item.summary}</p>}
                      {item.content && <p>{item.content}</p>}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <RelatedProducts
        title="Other D2D formulations"
        products={related}
        hrefFor={(p) => `/doctors/${p.id}`}
        footerLink={<Link to="/doctors" className="eu-link">View the full D2D range</Link>}
      />
    </div>
  );
};

export default DoctorProduct;
