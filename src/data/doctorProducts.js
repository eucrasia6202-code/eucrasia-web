import reso1 from '../assets/optimized/reso1.JPG';
import reso2 from '../assets/optimized/reso2.JPG';
import reso3 from '../assets/optimized/reso3.JPG';
import jodit1 from '../assets/optimized/jodit.JPG';
import jodit2 from '../assets/optimized/jodit2.JPG';
import jodit3 from '../assets/optimized/jodit3.JPG';
import ani1 from '../assets/optimized/ani1.JPG';
import ani2 from '../assets/optimized/ani2.JPG';
import ani3 from '../assets/optimized/ani3.JPG';
import fib1 from '../assets/optimized/fib1.JPG';
import fib2 from '../assets/optimized/fib2.JPG';
import fib3 from '../assets/optimized/fib3.JPG';
import ant1 from '../assets/optimized/ant1.JPG';
import ant2 from '../assets/optimized/ant2.JPG';
import ant3 from '../assets/optimized/ant3.JPG';
import dia1 from '../assets/optimized/dia1.JPG';
import dia2 from '../assets/optimized/dia2.JPG';
import dia3 from '../assets/optimized/dia3.JPG';
import stress1 from '../assets/optimized/stressD1.JPG';
import stress2 from '../assets/optimized/stressD2.JPG';
import stress3 from '../assets/optimized/stressD3.JPG';
import hepo1 from '../assets/optimized/hepo1.JPG';
import hepo2 from '../assets/optimized/hepo2.JPG';
import hepo3 from '../assets/optimized/hepo3.JPG';
import imgHemorrhoids from '../assets/optimized/Hemorrhoids.webp';
import imgReproductive from '../assets/optimized/Reproductive System.webp';
import imgVascular from '../assets/optimized/Vascular System.webp';
import imgStress from '../assets/optimized/Stress & Anxiety.webp';

export const doctorProducts = [
  {
    id: "reso-forte-caplets",
    title: "Reso Forte Caplets",
    image: reso1,
    carouselImages: [reso1, reso2, reso3],
    category: "Bone & Joint",
    description: "Indications: Acute & Chronic Arthritis, Spondylitis, Frozen shoulder, Lumbago",
    dosage: "Acute conditions: Two caplets twice a day for 15 days followed by one caplet for recommended period.\nChronic conditions: One caplet twice a day for a period directed by physician",
    price: "MRP: Rs 1920 for 120 caplets",
    details: [
      { title: "Packing", content: "4 X 3 X 10 's" },
    ],
  },
  {
    id: "jodit-caplets",
    title: "Jodit Caplets",
    image: jodit1,
    carouselImages: [jodit1, jodit2, jodit3],
    category: "Bone & Joint",
    description: "Indications: Osteoarthritis, Osteoporosis, Post menopausal osteoporosis, Fractures",
    dosage: "One caplet twice daily or as directed by physician",
    price: "MRP: Rs 1440 for 120 caplets",
    details: [
      { title: "Packing", content: "4 X 3 X 10 's" }
    ]
  },
  {
    id: "anximo-s-caplets",
    title: "Anximo-S Caplets",
    image: ani1,
    carouselImages: [ani1, ani2, ani3],
    category: "Stress & Anxiety",
    description: "Indications: Anidra(Insomnia), Depression, Schizophrenia",
    dosage: "One caplet , two hours before retiring to bed or as directed by physician",
    price: "MRP: Rs 1680 for 120 caplets",
    details: [
      { title: "Packing", content: "4 X 3 X 10 's" }
    ]
  },
  {
    id: "stressdip-caplets",
    title: "StressDIP Caplets",
    image: stress1,
    carouselImages: [stress1, stress2, stress3],
    category: "Stress & Anxiety",
    description: "Indications: Stress, Anxiety, Insomnia",
    dosage: "One to two caplets per day or as directed by physician",
    price: "MRP: Rs 480 for 30 caplets",
    details: [
      { title: "Packing", content: "3 X 10’s" }
    ]
  },
  {
    id: "stressdip-gel",
    title: "StressDIP Gel",
    image: imgStress,
    category: "Stress & Anxiety",
    description: "Indications: Stress, Anxiety, Insomnia",
    dosage: "Massage One inch of gel two to three times a day on forehead etc",
    price: "MRP: Rs 450",
    details: [
      { title: "Packing", content: "120 gm tube" }
    ]
  },
  {
    id: "fitobac-caplets",
    title: "Fitobac Caplets",
    image: fib1,
    carouselImages: [fib1, fib2, fib3],
    category: "Herbal Antibiotic",
    description: "Indications: Upper & Lower Respiratory infections, Urinary tract infections, G>I tract infections, Skin infections. (Broad spectrum antimicrobial, antifungal, antiviral and antiprotozoal)",
    dosage: "One caplet twice daily or as directed by physician",
    price: "MRP: Rs 1680 for 120 caplets",
    details: [
      { title: "Packing", content: "4 X 3 X 10 's" }
    ]
  },
  {
    id: "srink-caplets",
    title: "Srink Caplets",
    image: imgHemorrhoids,
    category: "Hemorrhoids",
    description: "Indications: Haemorrhoids (external & internal), Anal fissures, Rectal inflammatory conditions, Asrigdara(excessive menstrual bleeding or between periods)",
    dosage: "Grade I One caplet twice daily for 15 days\n                  Grade II  One caplet twice/thrice a day for 60 days\n                  Grade III Two caplets twice/thrice a day for 3 to 4 days followed by           regular usage as directed by physician",
    price: "MRP: Rs 1920 for 120 caplets",
    details: [
      { title: "Packing", content: "4 X 3 X 10’s" }
    ]
  },
  {
    id: "antasia-caplets",
    title: "Antasia Caplets",
    image: ant1,
    carouselImages: [ant1, ant2, ant3],
    category: "Gastro",
    description: "Indications: Hyper acidity, Peptic ulcers, GERD",
    dosage: "One to two caplets twice/thrice a day",
    price: "MRP: Rs 1440 for 120 caplets",
    details: [
      { title: "Packing", content: "4 X 3 X 10’s" }
    ]
  },
  {
    id: "diacia-caplets",
    title: "Diacia Caplets",
    image: dia1,
    carouselImages: [dia1, dia2, dia3],
    category: "Diabetes",
    description: "Indications: NIDD, Pre-diabetes",
    dosage: "One caplet twice daily or as directed by physician",
    price: "MRP: RS 1440 for 120 caplets",
    details: [
      { title: "Packing", content: "4 X 3 X 10’s" }
    ]
  },
  {
    id: "hepo-ts-caplets",
    title: "Hepo TS Caplets",
    image: hepo1,
    carouselImages: [hepo1, hepo2, hepo3],
    category: "Liver",
    description: "Ayurvedic support for liver disorders: hepatitis, cirrhosis, sluggish liver, intoxicated liver. Bhuiamalaki for Hepatitis B. Pitta-pacifying, hepatoprotective.",
    benefits: "Hepatoprotective · Pitta pacifying · Detoxification · Appetiser · Digestant",
    dosage: "One to two caplets twice daily or as directed by physician",
    price: "MRP: On request",
    details: [
      { title: "Indications", content: ["Hepatitis", "Cirrhosis", "Sluggish liver", "Liver damage", "Intoxicated liver", "Jaundice", "Anemia"] },
      { title: "Packing", content: "10 x 10's" },
    ],
        expandable: [
      {
        title: "Liver — Ayurvedic Perspective",
        summary: "Liver is the Pitta or Fire organ. Poor liver leads to inflammation and infection.",
        content: "In Ayurveda the liver is the 'life of the liver'. Liver is the Pitta or Fire organ, it is here that many health problems originate which are already Pitta related health problems. If one has poor liver can lead to many complaints accompanied with inflammation and infection. Excess bile production or congestion usually indicates high Pitta. According to Ayurveda the liver is the seat of fire in the body and easily heats up causing various inflammatory diseases."
      },
      {
        title: "Liver Enzymes & Emotions",
        summary: "Bhuta agnis enzyme change digested food. Seat of Pitta related negative and positive emotions.",
        content: "The subtle enzymes 'bhuta agnis' are present in the liver which change digested food into the five elements needed to build the body. According to Ayurveda the liver is also the seat of most Pitta related negative emotions such as anger, irritability, jealousy, over ambition and positive emotions such as courage, confidence, excitement, stress, depression, enthusiasm and will power."
      },
      {
        title: "Liver — Vital Organ",
        summary: "Largest and most vital organ. Damage reduces functioning, early assistance vital to give liver a chance to heal.",
        content: "The liver is the largest and one of the most vital organs in the body. All of our blood flows through it and at any one time there can be as much as a pint of our blood supply in it. Where the liver is damaged scar tissue forms and stops the flow of healthy cells. Eventually if the scar tissue out numbers the healthier tissue the liver’s functioning power dips. If this occurs it is vital that assistance is sought immediately and procedures followed to give the liver a chance to heal. The longer it is left in a damaged state the less the chances of recovery. So it is vital that we do all that we can to keep the liver well, clean and in tip-top working order. Any disruption to the organ can be fatal. Such a large and important part of our inner body is bound to be more susceptible to disease and infection.\n\nLiver Disorders: Hepatitis, Cirrhosis, a sluggish liver, & general liver damage"
      },
      {
        title: "Liver Disease due to Intoxicated Liver",
        summary: "An ailing and intoxicated liver results in ailments like anorexia, impairment of digestion, anemia, jaundice, hepatitis.",
        content: "In case of liver disease, the liver which is a very significant organ of your body, becomes inflamed and intoxicated and it consequently loses its work efficiency. The ailing and intoxicated liver results in the formation of a number of ailments like anorexia, impairment of digestion, anemia, jaundice, hepatitis etc. As per Ayurveda, natural working of liver is considered to be of prime importance for maintaining natural well being. Liver or 'yakrit' as pronounced in ancient Ayurveda text, is believed to be the most eminent natural aid that helps the bone marrow in the formation of red blood cells. Insufficiency in this function that leads to disease like anemia and further deterioration results into onset of a liver disease called jaundice."
      },
      {
        title: "Ayurvedic Causes of Liver Disease",
        summary: "Results from inflammation, infection or obstruction. Leads to imbalance or distortion in all three doshas.",
        content: "According to the ancient therapeutic science of Ayurveda, liver disease may result from inflammation of the liver, an infection or obstruction of the bile duct due to cirrhosis of liver. Ayurveda believes that when the liver is unable to perform well, it also leads to imbalance or distortion in all the three doshas or humors of the body viz. vata or the air, pitta or the fire and kapha or the phlegm. This vitiation of imbalance in the natural working of liver along with the three doshas lays the ground in formation of liver disease."
      },
      {
        title: "Pitta Increase & Symptoms",
        summary: "Considerable increase in pitta dosha giving pale yellow colour to skin and stools, impairment of digestion.",
        content: "As the liver disease progresses, there is a considerable increase in the pitta dosha, which is the element of fire inside the body. Increase in the pitta dosha tends to give the skin pale yellow colour. Also, since the bile does not go naturally into the intestines, the stools of the patient suffering from liver disease lose their brown colour and become pale. This further leads to impairment of digestion, loss of appetite and feeling of vomiting. Sometimes there is pain in the region of liver and it is tender to touch as in case of liver diseases like jaundice and hepatitis."
      },
      {
        title: "Treatment Approach",
        summary: "Discover underlying cause of liver disease before commencing treatment.",
        content: "According to Ayurveda therapy, it is of foremost importance to discover the underlying cause of the liver disease before commencing the treatment. This is because a liver disease may result from numerous causes like diet and lifestyle discrepancy or due to improper functioning of liver and digestive system."
      },
      {
        title: "Liver — Engine of the Body",
        summary: "Manufactures, stores, transports, repacks and filters essential nutrients and toxic substances.",
        content: "The liver is so delicately linked to dietary intake and how effectively and efficiently the body uses, storage, detoxification of dietary derivatives that are to be absorbed from the intestine. Most of the nutrients absorbed from the intestine are transported directly to the liver for storage, repacking or combining with other compounds. Waste products and other potentially toxic substances produced in the body or absorbed from the intestine are detoxified in the liver. The liver is rightly called the engine of the body. The liver plays a pivotal role in the manufacture, storage and regulation of essential compounds.\n\nThe liver plays an important role in the regulation of glycogen and sugar levels also. Minerals, proteins, sugars and fats are manufactured, stored, and regulated by this organ and liver damage can lead to many serious health problems."
      },
      {
        title: "Bhuimalaki",
        summary: "Pacifies Kapha and Pitta doshas. Specific action on Pitta dosha.",
        content: "Bhuimalaki: Used in Liver disorders and Hepatitis B Virus. It pacifies Kapha and Pitta doshas. It acts as an appetiser, digestant, mild laxative. Modern research reveals that Phyllanthus niruri is useful in Viral hepatitis B1,2. It has a specific action on Pitta dosha, hence is very useful in blood disorder-Raktapitta. It also alleviates toxins."
      },
      {
        title: "Composition",
        summary: "Each one gram film coated caplet contains extracts equivalent to in mg: Bhuimlaki 600, Katuki 300, Punernava 200, Haridra 100, Bhringaraj 400, Kalmegh 300, Erandamool 100.",
        content: "Each one gram film coated caplet contains extracts equivalent to in mg:\nBHUIMLAKI – 600 mg\nKATUKI – 300 mg\nPUNERNAVA – 200 mg\nHARIDRA – 100 mg\nBHRINGARAJ – 400 mg\nKALMEGH – 300 mg\nERANDAMOOL – 100 mg"
      }
    ],
  },
  {
    id: "yuvi-forte-caplets",
    title: "Yuvi Forte Caplets",
    image: imgReproductive,
    category: "Reproductive",
    description: "Ayurvedic support for male sub-fertility and oligospermia. Improves sperm count, motility and semen quality. Gokshur and Kavach beeja for fertility and libido.",
    benefits: "Sperm count · Motility · Libido · Testosterone support · Premature ejaculation",
    dosage: "One to two caplets twice daily or as directed by physician",
    price: "MRP: On request",
    details: [
      { title: "Indications", content: ["Male sub-fertility", "Oligospermia (low sperm count)", "Reduced sperm motility", "Premature ejaculation", "Low libido"] },
      { title: "Packing", content: "4 × 3 × 10's" },
    ],
        expandable: [
      {
        title: "Sub-fertility — Overview",
        summary: "Infertility or sub-fertility is any form of reduced fertility with prolonged time. Affects approx 15% of couples attempting to have children.",
        content: "Infertility or sub-fertility can be generally described as any form of reduced fertility with prolonged time. In 1993, the World Health Organization (WHO) defined the sub-fertility as 'lack of conception after at least 12 months of unprotected intercourse'. Approximately, a substantial proportion of couples show sub-fertility in the world. According to American Fertility Association – AFA Report, 2006, the number of couples affected by sub-fertility is currently estimated as 15% of all couples attempting to have children in the world. Sub-fertility can be identified in both males and females. Further, research findings revealed that 40–60% of male sub-fertility is found in total sub-fertile population. Therefore reproductive failures due to sub fertility will be a growing problem in future."
      },
      {
        title: "Oligospermia (Low Sperm Count)",
        summary: "Quality and quantity of sperm is less than 20 million per milliliter resulting in male infertility. Ayurvedic therapy restores sperm count.",
        content: "Oligospermia or low sperm count is a problem where the quality and quantity of sperm is less than 20 million per milliliter. The result of this disorder is male infertility. A Ayurvedic therapy works wonderfully in this problem. The total time period of treatment, the sperm count is restored to normal levels and the chances of having an issue are greatly enhanced."
      },
      {
        title: "Causes for Low Sperm Count",
        summary: "Stress, obesity, tight underpants, hot water, alcohol, smoking, and heat can have a detrimental effect on normal sperm production.",
        content: "Stress at work place or in family, strained relationship, and physical stress can temporarily cause low sperm count. Some studies have revealed that obesity may be a cause for low sperm count. Tight underpants, bathing in very hot water, sitting for long hours, over weight in which fat layers sag on testicles reduce sperm count. Over exertion physically and mentally. Alcohol can damage sperms. Hence alcohol intake should be reduced to increase fertility. Smoking impairs sperm count, sperm motility, reduces sperm lifespan. Smoking over 20 cigarettes a day has been shown to reduce both the sperm count and the sperm motility to quite a major degree. Heat can have a detrimental effect on normal sperm production."
      },
      {
        title: "Ayurvedic Treatment — Results",
        summary: "Improvement in semen report within 3–4 weeks. Increased quantity, sperm count, motile sperms. Decreased sluggish, dead sperms and pus cells.",
        content: "The Ayurvedic treatment for low sperm count (Oligospermia) can help you to see improvement in your semen report within as much as 3–4 weeks duration. The results can vary from person to person but there should be impact on the following parameters: The quantity of semen increases. Sperm count also goes up. The number of motile sperms (responsible for babies) shoots up. The number of non-motile and sluggish sperms goes down. The number of dead sperms also comes down. Pus cells in semen analysis goes down."
      },
      {
        title: "Gokshur (Tribulus terrestris)",
        summary: "Augments testosterone by raising GnRH, LH, and FSH. Encouraging effect on bone marrow common and the Kavach beej.",
        content: "Some have evaluated the tonic properties of Tribulus terrestris or Small caltrops to the actions of Chinese ginseng, but these takes place due to completely different method. It is also asserted that Tribulus terrestris augment testosterone by raising the levels of gonadotropin releasing hormone (GnRH) that in turn arouse the production of Luteinizing Hormone (LH) and follicle-stimulating hormone (FSH). Testosterone, in addition to its role in muscle building and increasing fertility levels and augment libido is also known to have an encouraging effect on bone marrow common and the Kavach beej. It is a very …"
      },
      {
        title: "Kavach Beeja",
        summary: "Reproductive health of Male and Female infertility. Contains several phytochemicals like alkaloids.",
        content: "Reproductive health of Male and Female infertility. Kavach contains several phytochemicals like alkaloids..."
      }
    ],
  },
  {
    id: "varicasia-caplets",
    title: "Varicasia Caplets",
    image: imgVascular,
    category: "Vascular",
    description: "Indications: Varicose veins, CVI, Varicose ulcers",
    dosage: "One caplet twice or thrice a day or as directed by physician",
    price: "MRP: Rs 1080 for 60 caplets",
    details: [
      { title: "Packing", content: "6 X 10’s" }
    ]
  },
  {
    id: "varicasia-gel",
    title: "Varicasia Gel",
    image: imgVascular,
    category: "Vascular",
    description: "Indications: Varicose veins, CVI, Varicose ulcers",
    dosage: "Gently massage required amount of gel on affected region (3 to 4 times a day)",
    price: "MRP: Rs 450",
    details: [
      { title: "Packing", content: "120 gram tube" }
    ]
  },
  {
    id: "stressdip-caplets",
    title: "StressDIP Caplets",
    image: stress1,
    carouselImages: [stress1, stress2, stress3],
    category: "Stress & Anxiety",
    description: "Indications: Stress, Anxiety, Insomnia",
    dosage: "Recommended one caplet at around 7.30 to 8.00 pm, before dinner",
    price: "MRP: Rs 480 for 30 caplets",
    details: [
      { title: "Packing", content: "4 X 3 X 10’s" }
    ]
  },
  {
    id: "stressdip-gel",
    title: "StressDIP Gel",
    image: stress1,
    carouselImages: [stress1],
    category: "Stress & Anxiety",
    description: "Indications: Stress, Anxiety, Insomnia",
    dosage: "Massage One inch of gel two to three times a day on forehead etc",
    price: "MRP: Rs 450",
    details: [
      { title: "Packing", content: "120 gm tube" }
    ]
  },
];
