import stress1 from '../assets/optimized/stressD1.JPG';
import stress2 from '../assets/optimized/stressD2.JPG';
import stress3 from '../assets/optimized/stressD3.JPG';
import carousel1 from '../assets/optimized/carousel1.webp';
import carousel2 from '../assets/optimized/carousel2.webp';

export const kits = [
  {
    id: "stressdip-kit",
    title: "StressDIP Combo pack",
    subtitle: "(Caplets & Gel)",
    category: "Stress & Anxiety",
    price: "₹2,800",
    image: stress1,
    carouselImages: [stress1, stress2, stress3],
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
    image: carousel1,
    carouselImages: [carousel1, carousel2],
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
