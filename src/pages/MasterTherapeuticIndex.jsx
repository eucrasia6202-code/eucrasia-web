import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { therapeuticIndexData } from "../data/therapeuticIndexData";
import {
  hasTherapeuticIndex,
  normalizeTherapeuticIndex,
  parseTableRows,
  parseTextBlocks,
  splitLeadLabel,
} from "../utils/therapeuticIndex";
import { updateSEO } from "../utils/seo";
import "./MasterTherapeuticIndex.css";

// Product images
import reso1 from "../assets/optimized/reso1.JPG";
import jodit1 from "../assets/optimized/jodit.JPG";
import ani1 from "../assets/optimized/ani1.JPG";
import fib1 from "../assets/optimized/fib1.JPG";
import imgHemorrhoids from "../assets/optimized/Hemorrhoids.webp";
import ant1 from "../assets/optimized/ant1.JPG";
import hepo1 from "../assets/optimized/hepo1.JPG";
import imgReproductive from "../assets/optimized/Reproductive System.webp";
import imgVascular from "../assets/optimized/Vascular System.webp";
import carousel1 from "../assets/optimized/carousel1.webp";
import stress1 from "../assets/optimized/stressD1.JPG";
import stressdipImg from "../assets/optimized/stressdip.png";
import defaultDoctorImg from "../assets/optimized/d2d3.png";

/** Core Bundled Catalog */
const DEFAULT_PRODUCT_CATALOG = [
  {
    id: "reso-forte-caplets",
    name: "Reso Forte Caplets",
    category: "Bone & Joint",
    form: "Caplets",
    pack: "4 X 3 X 10's",
    image: reso1,
    tagline: "Acute & Chronic Musculo-Skeletal Anti-Inflammatory Formulation",
    keyIndications: "Acute Cases of Spondylosis, Lumbago, Frozen Shoulder, Sciatica, Arthritis, Sprains",
    doctorUrl: "/doctors/reso-forte-caplets",
  },
  {
    id: "srink-caplets",
    name: "Srink Caplets",
    category: "Ano-Rectal & Hemorrhoids",
    form: "Caplets",
    pack: "4 X 3 X 10's",
    image: imgHemorrhoids,
    tagline: "Hemostatic, Astringent & Pile Mass Reduction Formulation",
    keyIndications: "Hemorrhoids (Internal & External), Bleeding Piles, Anal Fissures",
    doctorUrl: "/doctors/srink-caplets",
  },
  {
    id: "anximo-s-caplets",
    name: "Anximo-S Caplets",
    category: "Stress & Anxiety",
    form: "Caplets",
    pack: "4 X 3 X 10's",
    image: ani1,
    tagline: "Neuro-Sedative, Anxiolytic & Natural Sleep Restorative",
    keyIndications: "Insomnia (Anidra), Depression, Schizophrenic Disorders, Epilepsy",
    doctorUrl: "/doctors/anximo-s-caplets",
  },
  {
    id: "fitobac-caplets",
    name: "Fitobac Caplets",
    category: "Herbal Antibiotic",
    form: "Caplets",
    pack: "4 X 3 X 10's",
    image: fib1,
    tagline: "Broad-Spectrum Herbal Antimicrobial, Antiviral & Immuno-Modulator",
    keyIndications: "Upper & Lower RTI, Skin & Soft Tissue, Gynaec, Ano-Rectal, Viral Infections",
    doctorUrl: "/doctors/fitobac-caplets",
  },
  {
    id: "antasia-caplets",
    name: "Antasia Caplets",
    category: "Gastro & Acid-Peptic",
    form: "Caplets",
    pack: "4 X 3 X 10's",
    image: ant1,
    tagline: "Anti-Secretory, Natural Antacid & Mucosal Defense Formulation",
    keyIndications: "Acid-Peptic Disorders, Gastric & Duodenal Ulcers, Dyspepsia, Flatulence, GERD",
    doctorUrl: "/doctors/antasia-caplets",
  },
  {
    id: "jodit-caplets",
    name: "Jodit Caplets",
    category: "Bone & Joint",
    form: "Caplets",
    pack: "10 X 10's",
    image: jodit1,
    tagline: "Mesenchymal Stem Cell & Chondroblast Joint Regenerator",
    keyIndications: "Osteoarthritis, Osteoporosis, Osteomalacia, Fractures & Bone Healing, Fibroids",
    doctorUrl: "/doctors/jodit-caplets",
  },
  {
    id: "hepo-ts-caplets",
    name: "Hepo TS Caplets",
    category: "Liver Care",
    form: "Caplets",
    pack: "10 X 10's",
    image: hepo1,
    tagline: "Hepatoprotective, Pitta-Pacifying & Hepatic Rejuvenation Formulation",
    keyIndications: "Hepatitis (incl. Hep B), Cirrhosis, Sluggish Liver, Liver Damage, Jaundice",
    doctorUrl: "/doctors/hepo-ts-caplets",
  },
  {
    id: "yuvi-forte-caplets",
    name: "Yuvi Forte Caplets",
    category: "Reproductive Health",
    form: "Caplets",
    pack: "4 × 3 × 10's",
    image: imgReproductive,
    tagline: "Ayurvedic Support for Male Sub-Fertility, Libido & Oligospermia",
    keyIndications: "Male Sub-Fertility, Oligospermia (Low Sperm Count), Reduced Motility, Libido",
    doctorUrl: "/doctors/yuvi-forte-caplets",
  },
  {
    id: "varicasia-caplets",
    name: "Varicasia Caplets",
    category: "Vascular Health",
    form: "Caplets",
    pack: "6 X 10's",
    image: imgVascular,
    tagline: "Vein Wall Elasticity, Valve Integrity & Microcirculation Formulation",
    keyIndications: "Varicose Veins, Chronic Venous Insufficiency (CVI), Varicose Ulcers",
    doctorUrl: "/doctors/varicasia-caplets",
  },
  {
    id: "varicasia-gel",
    name: "Varicasia Gel",
    category: "Vascular Health",
    form: "Topical Gel",
    pack: "120 gm tube",
    image: carousel1,
    tagline: "Topical Venotonic, Coolant & Anti-Inflammatory Gel",
    keyIndications: "Varicose Veins, Edema, Heaviness, Aching & Swelling Relief",
    doctorUrl: "/doctors/varicasia-gel",
  },
  {
    id: "stressdip-caplets",
    name: "StressDIP Caplets",
    category: "Stress & Anxiety",
    form: "Caplets",
    pack: "4 X 3 X 10's / 3 X 10's",
    image: stress1,
    tagline: "HPA-Axis Regulation, Cortisol Balancer & Neuroprotection",
    keyIndications: "Anxiety, Tension, Stress, Dementia, Disturbed Sleep, Cognitive Support",
    doctorUrl: "/doctors/stressdip-caplets",
  },
  {
    id: "stressdip-gel",
    name: "StressDIP Gel",
    category: "Stress & Anxiety",
    form: "Topical Gel",
    pack: "120 gm tube",
    image: stressdipImg,
    tagline: "Instant Headache, Tension Relief & Calming Topical Gel",
    keyIndications: "Tension Headaches, Migraine, Stress Relief, Neck Tension, Sinus Relief",
    doctorUrl: "/doctors/stressdip-gel",
  },
];

/* Helper to guess dosage form from product title */
const deriveFormFromTitle = (title = "") => {
  const t = title.toLowerCase();
  if (t.includes("gel")) return "Topical Gel";
  if (t.includes("caplet")) return "Caplets";
  if (t.includes("syrup") || t.includes("liquid")) return "Syrup";
  if (t.includes("oil") || t.includes("taila")) return "Medicated Oil";
  if (t.includes("churna") || t.includes("powder")) return "Churna (Powder)";
  if (t.includes("tablet") || t.includes("vati") || t.includes("gutika")) return "Tablets";
  if (t.includes("capsule")) return "Capsules";
  if (t.includes("kit") || t.includes("combo")) return "Combo pack";
  return "Standard Formulation";
};

/* Helper to extract packaging details */
const derivePackFromDetails = (details, weight) => {
  if (Array.isArray(details)) {
    const packObj = details.find((d) => d && /pack/i.test(d.title || ""));
    if (packObj?.content) return String(packObj.content);
    const anyDetail = details[0]?.content;
    if (typeof anyDetail === "string") return anyDetail;
  }
  if (typeof weight === "string" && weight.trim()) return weight.trim();
  return "Standard Packaging";
};

/* Helper to render lead bold text */
const RichText = ({ text }) => {
  const [label, rest] = splitLeadLabel(text);
  if (!label) return text;
  return (
    <>
      <strong className="mti-lead">{label}</strong>
      {rest && ` ${rest}`}
    </>
  );
};

/* Renders text blocks with paragraphs and lists */
const MonographText = ({ body }) => {
  const blocks = parseTextBlocks(body);
  return (
    <div className="mti-prose">
      {blocks.map((b, i) => {
        if (b.type !== "list") {
          return (
            <p key={i}>
              <RichText text={b.text} />
            </p>
          );
        }
        const ListTag = b.ordered ? "ol" : "ul";
        return (
          <ListTag key={i} className={`mti-list ${b.ordered ? "mti-list--ordered" : ""}`}>
            {b.items.map((item, j) => (
              <li key={j}>
                <RichText text={item} />
              </li>
            ))}
          </ListTag>
        );
      })}
    </div>
  );
};

/* Renders composition tables */
const MonographTable = ({ body }) => {
  const { notes, rows } = parseTableRows(body);
  const displayRows = rows.filter((cells) => {
    const c0 = (cells[0] || "").toLowerCase().trim();
    const c1 = (cells[1] || "").toLowerCase().trim();
    return !(
      (c0.includes("botanical extract") || c0.includes("herb")) &&
      (c1.includes("strength") || c1.includes("concentration"))
    );
  });

  return (
    <div className="mti-table-container">
      <div className="mti-table-header">Standardized Formulation Composition</div>
      {notes.map((note, i) => (
        <p key={i} className="mti-table-note">{note}</p>
      ))}
      {displayRows.length > 0 && (
        <div className="mti-table-wrap">
          <table className="mti-table">
            <tbody>
              {displayRows.map((cells, i) => (
                <tr key={i}>
                  <td>{cells[0]}</td>
                  <td>{cells[1] || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const MasterTherapeuticIndex = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [previewImage, setPreviewImage] = useState(null);
  const [toastMessage, setToastMessage] = useState("");
  const [selectedSectionFilter, setSelectedSectionFilter] = useState("all");
  const [dbProducts, setDbProducts] = useState([]);

  const [isMobileListOpen, setIsMobileListOpen] = useState(false);
  const monographRef = useRef(null);
  const sidebarListRef = useRef(null);

  // Lock/unlock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileListOpen) {
      document.body.style.overflow = "hidden";
      // Scroll list to top when drawer opens
      if (sidebarListRef.current) {
        sidebarListRef.current.scrollTop = 0;
      }
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileListOpen]);

  // SEO metadata
  useEffect(() => {
    const prevTitle = updateSEO(
      {
        title: "Therapeutic Index | Eucrasia - Clinical Monograph & Formulations Directory",
        description: "Official Eucrasia therapeutic index containing complete clinical monographs, Ayurvedic etiology, standardized botanical extract compositions, and dosages.",
        keywords: "therapeutic index, eucrasia clinical index, ayurvedic monographs, doctor formulations, herbal pharmacology",
      },
      "/therapeutic-index"
    );
    return () => {
      document.title = prevTitle;
    };
  }, []);

  // Fetch products from Supabase and subscribe to live updates
  useEffect(() => {
    let isMounted = true;
    const fetchDbProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("id, title, image, category, type, description, benefits, dosage, details, weight, therapeutic_index")
          .eq("type", "doctor")
          .order("created_at", { ascending: false });

        if (!error && data && isMounted) {
          setDbProducts(data);
        }
      } catch (err) {
        console.error("Failed to load products from database:", err);
      }
    };

    fetchDbProducts();

    const channel = supabase
      .channel("public:products-ti-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        () => {
          fetchDbProducts();
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // Merge default bundled products with database products
  const fullProducts = useMemo(() => {
    const dbMap = new Map((dbProducts || []).map((p) => [p.id, p]));

    const mergedKnown = DEFAULT_PRODUCT_CATALOG
      .filter((base) => {
        const dbProduct = dbMap.get(base.id);
        if (dbProduct && dbProduct.type === 'kit') return false;
        return true;
      })
      .map((base) => {
      const dbProduct = dbMap.get(base.id);
      let activeSections = (therapeuticIndexData[base.id]?.sections || []);
      let activeTitle = therapeuticIndexData[base.id]?.title || base.name;

      if (dbProduct && hasTherapeuticIndex(dbProduct.therapeutic_index)) {
        const norm = normalizeTherapeuticIndex(dbProduct.therapeutic_index);
        if (norm.sections.length > 0) {
          activeSections = norm.sections;
          activeTitle = norm.title || activeTitle;
        }
      }

      const dbHasCustomImg =
        dbProduct?.image &&
        (dbProduct.image.includes("supabase.co") || dbProduct.image.startsWith("http"));

      return {
        ...base,
        name: dbProduct?.title || base.name,
        title: activeTitle,
        category: dbProduct?.category || base.category,
        image: dbHasCustomImg ? dbProduct.image : base.image,
        pack: dbProduct?.details ? derivePackFromDetails(dbProduct.details, dbProduct.weight) : base.pack,
        keyIndications: dbProduct?.description || base.keyIndications,
        sections: activeSections,
      };
    });

    const knownIds = new Set(DEFAULT_PRODUCT_CATALOG.map((p) => p.id));

    // Admin added D2D products from Product Management (STRICTLY type === 'doctor')
    const newFromDb = (dbProducts || [])
      .filter((p) => !knownIds.has(p.id) && (p.type === "doctor" || !p.type))
      .map((p) => {
        let sections = [];
        let title = p.title || "New Formulation";

        if (hasTherapeuticIndex(p.therapeutic_index)) {
          const norm = normalizeTherapeuticIndex(p.therapeutic_index);
          sections = norm.sections || [];
          if (norm.title) title = norm.title;
        }

        // If no sections explicitly set in therapeutic_index, synthesize from product fields so new D2D products ALWAYS reflect!
        if (sections.length === 0) {
          if (p.description) {
            sections.push({
              heading: "Clinical Overview",
              type: "text",
              body: p.description,
            });
          }
          if (p.benefits) {
            sections.push({
              heading: "Indications & Clinical Benefits",
              type: "highlight",
              body: p.benefits,
            });
          }
          if (p.dosage) {
            sections.push({
              heading: "Dosage & Administration",
              type: "highlight",
              body: p.dosage,
            });
          }
          if (Array.isArray(p.details) && p.details.length > 0) {
            const comp = p.details.find((d) =>
              /composition|ingredients|extracts/i.test(d.title || "")
            );
            if (comp) {
              const compText = Array.isArray(comp.content)
                ? comp.content.join("\n")
                : String(comp.content || "");
              sections.push({
                heading: "Composition",
                type: "table",
                body: compText,
              });
            } else {
              p.details.forEach((d) => {
                if (d.title && d.content) {
                  sections.push({
                    heading: d.title,
                    type: "text",
                    body: Array.isArray(d.content) ? d.content.join("\n") : String(d.content),
                  });
                }
              });
            }
          }
        }

        const form = deriveFormFromTitle(p.title);
        const pack = derivePackFromDetails(p.details, p.weight);
        const doctorUrl = `/doctors/${p.id}`;

        return {
          id: p.id,
          name: p.title || title,
          title: title,
          category: p.category || "Clinical Formulations",
          form,
          pack,
          image: p.image || defaultDoctorImg,
          tagline: p.benefits || p.description || "Clinically standardized Ayurvedic formulation",
          keyIndications: p.description || p.benefits || "Clinical indications available in monograph",
          doctorUrl,
          sections,
          isNewlyAdded: true,
        };
      });

    return [...mergedKnown, ...newFromDb];
  }, [dbProducts]);

  // Dynamic Categories
  const categories = useMemo(() => {
    const set = new Set();
    fullProducts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["All", ...Array.from(set)];
  }, [fullProducts]);

  // Read active product ID
  const paramProductId = searchParams.get("product") || window.location.hash.replace("#", "");
  const activeProductId = fullProducts.some((p) => p.id === paramProductId)
    ? paramProductId
    : (fullProducts[0]?.id || DEFAULT_PRODUCT_CATALOG[0].id);

  // Filter products by search and category
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fullProducts.filter((p) => {
      const matchesCategory =
        selectedCategory === "All" || p.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!q) return true;

      if (
        p.title.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.keyIndications.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q)
      ) {
        return true;
      }

      return p.sections.some(
        (s) =>
          (s.heading && s.heading.toLowerCase().includes(q)) ||
          (s.body && s.body.toLowerCase().includes(q))
      );
    });
  }, [fullProducts, searchQuery, selectedCategory]);

  // Current active product
  const activeProduct = useMemo(() => {
    return (
      fullProducts.find((p) => p.id === activeProductId) ||
      filteredProducts[0] ||
      fullProducts[0]
    );
  }, [fullProducts, activeProductId, filteredProducts]);

  // Pager indices
  const currentIndex = fullProducts.findIndex((p) => p.id === activeProduct?.id);
  const prevProduct = currentIndex > 0 ? fullProducts[currentIndex - 1] : null;
  const nextProduct = currentIndex < fullProducts.length - 1 ? fullProducts[currentIndex + 1] : null;

  // Handle product switch
  const selectProduct = (id) => {
    setSearchParams({ product: id });
    setSelectedSectionFilter("all");
    setIsMobileListOpen(false);
    if (window.innerWidth < 1024 && monographRef.current) {
      const top = monographRef.current.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 2800);
  };

  const copyProductLink = () => {
    if (!activeProduct) return;
    const url = `${window.location.origin}/therapeutic-index?product=${activeProduct.id}`;
    navigator.clipboard.writeText(url).then(() => {
      showToast(`Link to ${activeProduct.name} copied to clipboard!`);
    });
  };

  // Section tabs for active product
  const productSectionTabs = useMemo(() => {
    if (!activeProduct) return [];
    return activeProduct.sections
      .map((s, idx) => ({
        id: `section-${idx}`,
        label: (s.heading || "").trim() || "Active Pharmacology",
        index: idx,
      }))
      .filter((tab) => Boolean(tab.label));
  }, [activeProduct]);

  // Filtered sections inside monograph
  const visibleSections = useMemo(() => {
    if (!activeProduct) return [];
    if (selectedSectionFilter === "all") return activeProduct.sections;
    const idx = parseInt(selectedSectionFilter, 10);
    return isNaN(idx) ? activeProduct.sections : [activeProduct.sections[idx]].filter(Boolean);
  }, [activeProduct, selectedSectionFilter]);

  return (
    <div className="mti-page">
      {/* ─── Hero Header Banner ─────────────────────────────────── */}
      <section className="mti-hero">
        <div className="mti-hero-container">
          <nav className="mti-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Therapeutic Index</span>
          </nav>

          <div className="mti-hero-meta-row">
            <div className="mti-badge">
              <span className="mti-badge-dot" />
              Clinical Formulations Directory
            </div>
            <span className="mti-badge-sub">
              {fullProducts.length} Standardized Formulations
            </span>
          </div>

          <h1 className="mti-hero-title">Therapeutic Index</h1>
          <p className="mti-hero-subtitle">
            An interactive clinical monograph reference for Eucrasia&apos;s standardized Ayurvedic formulations.
            Select any formulation from the directory on the left to examine complete disease etiology, classical Ayurvedic rationale,
            botanical active mechanisms, precise compositions, and clinical dosages.
          </p>
        </div>
      </section>

      {/* ─── Mobile Quick Formulation Selector (<1024px) ────────── */}
      <div className="mti-mobile-bar">
        <button
          type="button"
          className="mti-mobile-bar-btn"
          onClick={() => setIsMobileListOpen((v) => !v)}
          aria-expanded={isMobileListOpen}
        >
          <div className="mti-mobile-bar-left">
            <span className="mti-mobile-bar-tag">Active:</span>
            <span className="mti-mobile-bar-name">{activeProduct?.name}</span>
          </div>
          <div className="mti-mobile-bar-right">
            <span>Browse All ({filteredProducts.length})</span>
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${isMobileListOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </button>

        {/* Horizontal Quick-Scroll Strip on Mobile & Tablet */}
        <div className="mti-mobile-strip" role="tablist" aria-label="Quick formulation switcher">
          {filteredProducts.map((p) => {
            const isSelected = p.id === activeProduct?.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => selectProduct(p.id)}
                className={`mti-mobile-strip-chip ${isSelected ? "active" : ""}`}
              >
                <img src={p.image} alt="" className="mti-mobile-strip-img" loading="lazy" />
                <span className="mti-mobile-strip-name">{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Mobile Drawer Backdrop Overlay ──────────────────────── */}
      <div
        className={`mti-mobile-backdrop ${isMobileListOpen ? "open" : ""}`}
        onClick={() => setIsMobileListOpen(false)}
        role="presentation"
        aria-hidden={!isMobileListOpen}
      />

      {/* ─── Master-Detail Layout Grid ───────────────────────────── */}
      <div className="mti-main-container">
        {/* ─── Left Column: FORMULATIONS Card (Exact Match to Design) ─── */}
        <aside
          className={`mti-sidebar-column ${isMobileListOpen ? "mobile-open" : ""}`}
          aria-label="Formulations catalog"
        >
          <div className="mti-sidebar-card">
            {/* Header: Title + Badge */}
            <div className="mti-sidebar-header">
              <div className="mti-sidebar-title-row">
                <div className="mti-sidebar-title-wrap">
                  {/* Medicine jar/capsule formulation icon */}
                  <svg
                    className="mti-sidebar-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <rect x="5" y="8" width="14" height="13" rx="3" />
                    <path d="M8 8V5a1 1 0 011-1h6a1 1 0 011 1v3" />
                    <line x1="9" y1="13" x2="15" y2="13" />
                    <line x1="12" y1="10" x2="12" y2="16" />
                  </svg>
                  <h2 className="mti-sidebar-title">FORMULATIONS</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="mti-sidebar-count-badge">
                    {filteredProducts.length}
                  </span>
                  <button
                    type="button"
                    className="mti-sidebar-close-btn"
                    onClick={() => setIsMobileListOpen(false)}
                    aria-label="Close formulations catalog"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="mti-sidebar-search-wrap">
                <svg
                  className="mti-sidebar-search-icon"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, symptoms,"
                  className="mti-sidebar-search-input"
                  aria-label="Search products, symptoms"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="mti-sidebar-search-clear"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Category Dropdown */}
              <div className="mti-sidebar-select-wrap">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="mti-sidebar-select"
                  aria-label="Filter by category"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "All" ? "All Categories" : cat}
                    </option>
                  ))}
                </select>
                <svg
                  className="mti-sidebar-select-chevron"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>

            {/* Scrollable Formulations List */}
            <div className="mti-sidebar-list" role="tablist" ref={sidebarListRef}>
              {filteredProducts.map((p) => {
                const isSelected = p.id === activeProduct?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectProduct(p.id)}
                    className={`mti-sidebar-item ${isSelected ? "active" : ""}`}
                  >
                    <div className="mti-sidebar-thumb-wrap">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="mti-sidebar-thumb"
                        loading="lazy"
                      />
                    </div>
                    <div className="mti-sidebar-item-info">
                      <span className="mti-sidebar-item-cat">{p.category}</span>
                      <span className="mti-sidebar-item-name">{p.name}</span>
                      <span className="mti-sidebar-item-sub">
                        {p.form} • {p.pack}
                      </span>
                    </div>
                    <svg
                      className="mti-sidebar-item-arrow"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.5"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                );
              })}

              {filteredProducts.length === 0 && (
                <div className="mti-sidebar-empty">
                  <p className="font-semibold text-slate-700">No formulations found</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Try adjusting your search or category filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("All");
                    }}
                    className="mti-sidebar-empty-btn"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* ─── Right Column: Active Formulation Monograph ─────────── */}
        <main ref={monographRef} className="mti-monograph-column" role="main" aria-live="polite">
          {activeProduct ? (
            <article className="mti-monograph-card">
              {/* Monograph Hero Banner */}
              <header className="mti-mono-hero">
                <div
                  className="mti-mono-img-wrap"
                  onClick={() => setPreviewImage({ src: activeProduct.image, title: activeProduct.title })}
                  title="Click to view packaging"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setPreviewImage({ src: activeProduct.image, title: activeProduct.title });
                    }
                  }}
                >
                  <img
                    src={activeProduct.image}
                    alt={activeProduct.title}
                    className="mti-mono-img"
                  />
                  <span className="mti-mono-zoom-hint">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    Zoom
                  </span>
                </div>

                <div className="mti-mono-info">
                  <div className="mti-mono-badges">
                    <span className="mti-pill-cat">{activeProduct.category}</span>
                    <span className="mti-pill-form">{activeProduct.form}</span>
                    <span className="mti-pill-pack">Packaging: {activeProduct.pack}</span>
                  </div>

                  <h2 className="mti-mono-title">{activeProduct.title}</h2>
                  <p className="mti-mono-tagline">{activeProduct.tagline}</p>

                  <div className="mti-mono-actions">
                    <Link to={activeProduct.doctorUrl} className="mti-btn-doctor">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                      View in Doctor Store
                    </Link>

                    <button
                      type="button"
                      onClick={copyProductLink}
                      className="mti-btn-action"
                      title="Copy Direct Link to this Monograph"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Share Link
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="mti-btn-action"
                      title="Print Monograph"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" />
                      </svg>
                      Print
                    </button>
                  </div>
                </div>
              </header>

              {/* In-Monograph Section Tabs Filter */}
              {productSectionTabs.length > 1 && (
                <div className="mti-section-nav" role="tablist" aria-label="Monograph Sections">
                  <button
                    type="button"
                    onClick={() => setSelectedSectionFilter("all")}
                    className={`mti-section-pill ${selectedSectionFilter === "all" ? "active" : ""}`}
                  >
                    Full Monograph ({productSectionTabs.length} Sections)
                  </button>
                  {productSectionTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedSectionFilter(String(tab.index))}
                      className={`mti-section-pill ${selectedSectionFilter === String(tab.index) ? "active" : ""}`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Monograph Body: 100% Full Document Text & Sections */}
              <div className="mti-mono-body">
                {visibleSections.map((section, idx) => {
                  const heading = (section.heading || "").trim();
                  const isTable = section.type === "table" || heading.toLowerCase() === "composition";
                  const isDosage = heading.toLowerCase().includes("dosage") || heading.toLowerCase().includes("method of application");
                  const isIndications = heading.toLowerCase().includes("indication");
                  const isContra = heading.toLowerCase().includes("contraindication");
                  const isCaution = heading.toLowerCase().includes("caution");

                  if (isTable) {
                    return (
                      <section key={idx} className="mti-section-block">
                        <MonographTable body={section.body} />
                      </section>
                    );
                  }

                  if (isDosage) {
                    return (
                      <section key={idx} className="mti-section-block">
                        <div className="mti-card-highlight mti-card-highlight--dosage">
                          <h3 className="mti-highlight-header">
                            <svg className="w-4 h-4 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {heading || "Dosage & Clinical Administration"}
                          </h3>
                          <MonographText body={section.body} />
                        </div>
                      </section>
                    );
                  }

                  if (isIndications) {
                    return (
                      <section key={idx} className="mti-section-block">
                        <div className="mti-card-highlight mti-card-highlight--indications">
                          <h3 className="mti-highlight-header">
                            <svg className="w-4 h-4 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {heading || "Clinical Indications"}
                          </h3>
                          <MonographText body={section.body} />
                        </div>
                      </section>
                    );
                  }

                  if (isContra) {
                    return (
                      <section key={idx} className="mti-section-block">
                        <div className="mti-card-highlight mti-card-highlight--contra">
                          <h3 className="mti-highlight-header text-amber-800">
                            <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            Contraindications
                          </h3>
                          <MonographText body={section.body} />
                        </div>
                      </section>
                    );
                  }

                  if (isCaution) {
                    return (
                      <section key={idx} className="mti-section-block">
                        <div className="mti-card-highlight mti-card-highlight--caution">
                          <h3 className="mti-highlight-header text-rose-800">
                            <svg className="w-4 h-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Caution & Warnings
                          </h3>
                          <MonographText body={section.body} />
                        </div>
                      </section>
                    );
                  }

                  if (heading.toLowerCase() === "availability") {
                    return (
                      <section key={idx} className="mti-section-block">
                        <div className="mti-card-highlight">
                          <h3 className="mti-highlight-header">
                            <svg className="w-4 h-4 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                            Availability & Packaging
                          </h3>
                          <MonographText body={section.body} />
                        </div>
                      </section>
                    );
                  }

                  // Standard Clinical Section / Etiology / Herb Pharmacology
                  return (
                    <section key={idx} className="mti-section-block">
                      {heading && (
                        <div className="mti-section-heading">
                          <svg className="mti-section-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                          </svg>
                          <h3 className="mti-section-heading-text">{heading}</h3>
                        </div>
                      )}
                      <MonographText body={section.body} />
                    </section>
                  );
                })}
              </div>

              {/* Pager Footer Navigation */}
              <footer className="mti-mono-footer">
                <button
                  type="button"
                  disabled={!prevProduct}
                  onClick={() => prevProduct && selectProduct(prevProduct.id)}
                  className="mti-pager-btn"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>{prevProduct ? `Prev: ${prevProduct.name}` : "First Formulation"}</span>
                </button>

                <span className="mti-pager-count">
                  Formulation {currentIndex + 1} of {fullProducts.length}
                </span>

                <button
                  type="button"
                  disabled={!nextProduct}
                  onClick={() => nextProduct && selectProduct(nextProduct.id)}
                  className="mti-pager-btn"
                >
                  <span>{nextProduct ? `Next: ${nextProduct.name}` : "Last Formulation"}</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </footer>
            </article>
          ) : (
            <div className="p-12 text-center text-slate-500">
              Select a formulation from the directory above.
            </div>
          )}
        </main>
      </div>

      {/* ─── Image Zoom Lightbox Modal ────────────────────────── */}
      {previewImage && (
        <div
          className="mti-modal-overlay"
          onClick={() => setPreviewImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={previewImage.title}
        >
          <div className="mti-modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="mti-modal-close"
              onClick={() => setPreviewImage(null)}
              aria-label="Close image preview"
            >
              ✕
            </button>
            <img
              src={previewImage.src}
              alt={previewImage.title}
              className="mti-modal-img"
            />
            <h4 className="text-lg font-bold text-emerald-950 font-serif">{previewImage.title}</h4>
            <p className="text-xs text-slate-500 mt-1">Official Eucrasia formulation packaging</p>
          </div>
        </div>
      )}

      {/* ─── Toast Notification ──────────────────────────────── */}
      {toastMessage && (
        <aside className="mti-toast" role="status" aria-live="polite">
          <svg className="w-4 h-4 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
          {toastMessage}
        </aside>
      )}
    </div>
  );
};

export default MasterTherapeuticIndex;
