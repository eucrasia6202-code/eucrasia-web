import stress1 from '../assets/optimized/stressD1.JPG';
import stress2 from '../assets/optimized/stressD2.JPG';
import stress3 from '../assets/optimized/stressD3.JPG';
import stressCombo from '../assets/optimized/stressdip-combo.jpg';
import stressCaplets from '../assets/optimized/stressdip-caplets.jpg';
import stressGel from '../assets/optimized/stressdip-gel.jpg';
import variCombo from '../assets/optimized/varicasia-combo.jpg';
import variCaplets from '../assets/optimized/varicasia-caplets.jpg';
import variGel from '../assets/optimized/varicasia-gel.jpg';
import variPacking from '../assets/optimized/varicasia-packing.jpg';
import variGelPacking from '../assets/optimized/varicasia-gel-packing.jpg';

export const kits = [
  {
    id: "stressdip-kit",
    title: "StressDIP Combo pack",
    subtitle: "(Caplets & Gel)",
    category: "Stress & Anxiety",
    price: "₹2,800",
    image: stressCombo,
    carouselImages: [stressCombo, stressCaplets, stressGel],
    // Photos shipped with the site take priority over the images stored in
    // the database for this product (set Dec 2026). Remove this flag to go
    // back to managing StressDIP photos from the admin panel.
    preferLocalImages: true,
    description: "For stress, anxiety and tension relief support.",
    benefits: "Calm focus · Nervous system balance",
    includes: ["StressDIP Caplets", "StressDIP Gel"],
    details: [
      {
        title: "Highlights",
        content: [
          "Dual-format support with internal and topical care.",
          "Designed for day-to-day stress management.",
        ],
      },
      {
        title: "Usage",
        content: [
          "Use caplets as directed by physician.",
          "Apply gel on affected areas as recommended.",
        ],
      },
    ],
  },
  {
    id: "varicasia-combo-pack",
    title: "Varicasia Combo pack",
    subtitle: "(Caplets & Gel)",
    category: "Circulation",
    price: "₹3,200",
    image: variCombo,
    carouselImages: [variCombo, variCaplets, variGel, variPacking, variGelPacking],
    preferLocalImages: true,
    description: "Support for varicose veins and circulation comfort.",
    benefits: "Vein tone support · Soothing relief",
    includes: ["Varicasia Caplets", "Varicasia Gel"],
    details: [
      {
        title: "Highlights",
        content: [
          "Clinician-inspired combo pack for vein tone support.",
          "Balanced routine for everyday leg comfort.",
        ],
      },
    ],
  },
];


/** Apply bundled photos for kits flagged with preferLocalImages. */
export const withLocalKitImages = (product) => {
  if (!product) return product;
  const local = kits.find((k) => k.id === product.id);
  if (!local?.preferLocalImages) return product;
  return { ...product, image: local.image, carouselImages: local.carouselImages };
};
