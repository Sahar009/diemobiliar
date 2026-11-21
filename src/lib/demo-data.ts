// Demo catalog data for the public website.
// Illustrative only — not real Mobiliar products or prices.

export type Category = {
  slug: string;
  name: string;
  description: string;
  icon: string; // lucide icon key resolved in components
};

export const categories: Category[] = [
  { slug: "home-property", name: "Home & Property", description: "Contents, building, glass and water damage protection for your home.", icon: "Home" },
  { slug: "personal-liability", name: "Personal & Liability", description: "Liability, legal protection and cover for your personal belongings.", icon: "Shield" },
  { slug: "motor-mobility", name: "Motor & Mobility", description: "Car, motorcycle, bicycle and roadside assistance cover.", icon: "Car" },
  { slug: "travel", name: "Travel", description: "Cancellation, baggage and assistance for trips at home and abroad.", icon: "Plane" },
  { slug: "health-accident", name: "Health & Accident", description: "Accident protection and emergency assistance.", icon: "HeartPulse" },
  { slug: "business-sme", name: "Business & SME", description: "Property, liability, cyber and equipment cover for businesses.", icon: "Briefcase" },
];

export type Product = {
  slug: string;
  categorySlug: string;
  name: string;
  summary: string;
  fromPremium: number; // CHF per year, illustrative
  popular?: boolean;
  benefits: string[];
  coverages: { name: string; detail: string }[];
  exclusions: string[];
  addOns: { name: string; price: number }[];
  deductibles: { amount: number; note: string }[];
  faqs: { q: string; a: string }[];
};

const homeContents: Product = {
  slug: "home-contents",
  categorySlug: "home-property",
  name: "Home Contents Insurance",
  summary: "Protects your household goods against fire, water, theft and accidental damage — the foundation of Swiss home protection.",
  fromPremium: 180,
  popular: true,
  benefits: [
    "Cover for fire, water and elemental damage",
    "Theft and burglary protection incl. simple larceny",
    "Glass breakage and accidental damage options",
    "Worldwide cover for portable items up to CHF 2,000",
    "24/7 claims hotline",
  ],
  coverages: [
    { name: "Fire & natural hazards", detail: "Fire, smoke, lightning, explosion and natural hazard events." },
    { name: "Water damage", detail: "Escape of water from pipes, appliances and heating systems." },
    { name: "Theft", detail: "Burglary, robbery and pickpocketing, incl. simple larceny option." },
    { name: "Glass", detail: "Breakage of glass in furniture and fixtures (add-on)." },
    { name: "Accidental damage", detail: "Sudden and unforeseen damage to contents (add-on)." },
  ],
  exclusions: [
    "Wear and tear, gradual deterioration",
    "Damage caused intentionally by the insured",
    "Cash and valuables above the agreed single-item limit",
    "Items not owned by the policyholder",
  ],
  addOns: [
    { name: "Water damage extension", price: 35 },
    { name: "Theft / simple larceny", price: 25 },
    { name: "Glass protection", price: 15 },
    { name: "Accidental damage", price: 45 },
  ],
  deductibles: [
    { amount: 200, note: "+15% premium" },
    { amount: 500, note: "Standard" },
    { amount: 1000, note: "−10% premium" },
  ],
  faqs: [
    { q: "What is the minimum sum insured?", a: "We recommend at least CHF 50,000 for a typical household; the calculator adjusts the premium to your contents value." },
    { q: "Is my bicycle covered?", a: "Bicycles are covered as contents at home. For cover on the road, see our Bicycle Protection product." },
    { q: "How fast are claims paid?", a: "Demo claims are typically 'settled' within the simulated workflow; real insurers average 2–4 weeks." },
  ],
};

const buildingProtection: Product = {
  slug: "building-protection",
  categorySlug: "home-property",
  name: "Building Protection",
  summary: "Cover for the building itself — fire, water, storm and glass damage to the structure.",
  fromPremium: 320,
  benefits: [
    "Structural cover for fire and natural hazards",
    "Water damage from pipes and appliances",
    "Glass breakage in windows and doors",
    "Optional earthquake cover",
  ],
  coverages: [
    { name: "Fire & natural hazards", detail: "Damage to the building structure." },
    { name: "Water", detail: "Escape of water affecting the building." },
    { name: "Glass", detail: "Breakage of fixed glass." },
    { name: "Storm & hail", detail: "Weather-related structural damage." },
  ],
  exclusions: ["Lack of maintenance", "Groundwater and flooding (unless endorsed)"],
  addOns: [{ name: "Earthquake cover", price: 60 }],
  deductibles: [{ amount: 500, note: "Standard" }, { amount: 1000, note: "−8% premium" }],
  faqs: [{ q: "Do I need this if I rent?", a: "No — tenants only need Home Contents. Building cover is for owners." }],
};

const personalLiability: Product = {
  slug: "personal-liability",
  categorySlug: "personal-liability",
  name: "Personal Liability Insurance",
  summary: "Covers damage you accidentally cause to others — the most recommended policy in Switzerland.",
  fromPremium: 95,
  popular: true,
  benefits: [
    "Cover up to CHF 5 million per claim",
    "Damage to third-party property and persons",
    "Legal defence costs included",
    "Family members included",
  ],
  coverages: [
    { name: "Property damage", detail: "Accidental damage to others' belongings." },
    { name: "Bodily injury", detail: "Accidental injury to third parties." },
    { name: "Legal costs", detail: "Defence and claims handling." },
  ],
  exclusions: ["Damage caused intentionally", "Professional/commercial activity"],
  addOns: [{ name: "Increase sum insured to CHF 10m", price: 20 }],
  deductibles: [{ amount: 0, note: "No deductible" }],
  faqs: [{ q: "Is liability mandatory?", a: "Not legally, but strongly recommended — one claim can cost hundreds of thousands." }],
};

const legalProtection: Product = {
  slug: "legal-protection",
  categorySlug: "personal-liability",
  name: "Legal Protection",
  summary: "Covers legal costs for disputes in everyday life, employment, tenancy and traffic.",
  fromPremium: 140,
  benefits: ["Legal advice hotline", "Cover for court and lawyer costs", "Employment and tenancy disputes"],
  coverages: [
    { name: "Private legal", detail: "Disputes in daily life." },
    { name: "Tenancy", detail: "Disputes with landlords." },
    { name: "Employment", detail: "Conflicts with employers." },
  ],
  exclusions: ["Criminal proceedings", "Disputes predating the policy"],
  addOns: [],
  deductibles: [{ amount: 0, note: "No deductible" }],
  faqs: [{ q: "Does it cover my divorce?", a: "Family law matters are typically excluded; check the policy wording." }],
};

const carInsurance: Product = {
  slug: "car-insurance",
  categorySlug: "motor-mobility",
  name: "Car Insurance",
  summary: "Third-party liability plus optional partial and fully comprehensive cover for your vehicle.",
  fromPremium: 450,
  popular: true,
  benefits: [
    "Mandatory third-party liability",
    "Partial cover: theft, glass, natural hazards",
    "Fully comprehensive incl. own damage",
    "24/7 roadside assistance option",
  ],
  coverages: [
    { name: "Liability", detail: "Damage to others — mandatory in Switzerland." },
    { name: "Partial", detail: "Theft, glass breakage, fire, natural hazards." },
    { name: "Fully comprehensive", detail: "Adds own damage from collisions." },
  ],
  exclusions: ["Off-road use", "Racing", "Intentional damage"],
  addOns: [{ name: "Roadside assistance", price: 40 }, { name: "Replacement vehicle", price: 55 }],
  deductibles: [{ amount: 500, note: "Standard" }, { amount: 1000, note: "−10% premium" }],
  faqs: [{ q: "What is the bonus-malus system?", a: "Swiss premiums adjust by claims history (bonus) or surcharge (malus)." }],
};

const bicycleProtection: Product = {
  slug: "bicycle-protection",
  categorySlug: "motor-mobility",
  name: "Bicycle Protection",
  summary: "Cover for theft, damage and liability while cycling — including e-bikes.",
  fromPremium: 60,
  benefits: ["Theft cover incl. simple larceny", "Accidental damage", "Third-party liability while riding"],
  coverages: [{ name: "Theft & damage", detail: "Bike and accessories up to agreed value." }],
  exclusions: ["Bikes left unattended over 12 hours"],
  addOns: [],
  deductibles: [{ amount: 100, note: "Standard" }],
  faqs: [{ q: "Are e-bikes covered?", a: "Yes, e-bikes up to 45 km/h; faster speed pedelecs need motor cover." }],
};

const travelCancellation: Product = {
  slug: "travel-cancellation",
  categorySlug: "travel",
  name: "Travel Cancellation",
  summary: "Reimbursement of prepaid travel costs if you must cancel or interrupt a trip.",
  fromPremium: 120,
  popular: true,
  benefits: ["Trip cancellation cover", "Interruption cover", "Missed departure protection"],
  coverages: [{ name: "Cancellation", detail: "Reimbursement of non-refundable costs." }],
  exclusions: ["Pre-existing medical conditions (unless declared)"],
  addOns: [{ name: "Annual multi-trip option", price: 80 }],
  deductibles: [{ amount: 0, note: "No deductible" }],
  faqs: [{ q: "When must I buy it?", a: "Typically within 14–30 days of booking the trip." }],
};

const baggageProtection: Product = {
  slug: "baggage-protection",
  categorySlug: "travel",
  name: "Baggage Protection",
  summary: "Cover for lost, stolen or damaged luggage and personal items while travelling.",
  fromPremium: 45,
  benefits: ["Lost or delayed baggage", "Theft of personal items", "Emergency purchases"],
  coverages: [{ name: "Baggage", detail: "Up to CHF 3,000 per trip." }],
  exclusions: ["Cash and jewellery (limited)"],
  addOns: [],
  deductibles: [{ amount: 100, note: "Standard" }],
  faqs: [],
};

const accidentProtection: Product = {
  slug: "accident-protection",
  categorySlug: "health-accident",
  name: "Accident Protection",
  summary: "Financial protection against the consequences of accidents — for you and your family.",
  fromPremium: 150,
  benefits: ["Daily allowance during recovery", "Death and disability lump sums", "Medical cost supplement"],
  coverages: [{ name: "Accident", detail: "24/7 worldwide cover." }],
  exclusions: ["Professional sport", "Intentional self-harm"],
  addOns: [{ name: "Family extension", price: 60 }],
  deductibles: [{ amount: 0, note: "No deductible" }],
  faqs: [{ q: "Is this health insurance?", a: "No — it complements basic health insurance with lump-sum accident benefits." }],
};

const businessLiability: Product = {
  slug: "business-liability",
  categorySlug: "business-sme",
  name: "Business Liability",
  summary: "Third-party liability cover for companies — premises, products, work and operations.",
  fromPremium: 890,
  benefits: ["Premises and operations liability", "Product liability option", "Environmental damage option"],
  coverages: [{ name: "General liability", detail: "Up to CHF 10m aggregate." }],
  exclusions: ["Professional advice errors (separate cover)"],
  addOns: [{ name: "Product liability", price: 120 }, { name: "Cyber extension", price: 180 }],
  deductibles: [{ amount: 1000, note: "Standard" }],
  faqs: [],
};

export const products: Product[] = [
  homeContents,
  buildingProtection,
  { slug: "glass-protection", categorySlug: "home-property", name: "Glass Protection", summary: "Breakage cover for windows, glass doors and shower enclosures.", fromPremium: 40, benefits: ["All fixed glass"], coverages: [{ name: "Glass", detail: "Breakage cover." }], exclusions: [], addOns: [], deductibles: [{ amount: 200, note: "Standard" }], faqs: [] },
  { slug: "water-damage", categorySlug: "home-property", name: "Water Damage", summary: "Extended cover for water damage to contents and building.", fromPremium: 55, benefits: ["Escape of water", "Backup of sewers"], coverages: [{ name: "Water", detail: "Extended water perils." }], exclusions: [], addOns: [], deductibles: [{ amount: 500, note: "Standard" }], faqs: [] },
  personalLiability,
  legalProtection,
  { slug: "family-protection", categorySlug: "personal-liability", name: "Family Protection", summary: "Combined liability and legal cover for the whole household.", fromPremium: 210, benefits: ["Liability + legal in one", "All family members"], coverages: [{ name: "Bundle", detail: "Liability and legal protection." }], exclusions: [], addOns: [], deductibles: [{ amount: 0, note: "No deductible" }], faqs: [] },
  { slug: "personal-belongings", categorySlug: "personal-liability", name: "Personal Belongings", summary: "All-risk cover for items you carry with you.", fromPremium: 75, benefits: ["Worldwide all-risk"], coverages: [{ name: "All-risk", detail: "Portable items." }], exclusions: [], addOns: [], deductibles: [{ amount: 100, note: "Standard" }], faqs: [] },
  carInsurance,
  { slug: "motorcycle-insurance", categorySlug: "motor-mobility", name: "Motorcycle Insurance", summary: "Liability and optional comprehensive cover for motorcycles and scooters.", fromPremium: 280, benefits: ["Liability", "Comprehensive option"], coverages: [{ name: "Motorcycle", detail: "Liability + optional comprehensive." }], exclusions: [], addOns: [], deductibles: [{ amount: 500, note: "Standard" }], faqs: [] },
  bicycleProtection,
  { slug: "roadside-assistance", categorySlug: "motor-mobility", name: "Roadside Assistance", summary: "Breakdown help and towing for car, motorcycle and bicycle.", fromPremium: 35, benefits: ["24/7 dispatch", "Towing", "On-site repair"], coverages: [{ name: "Assistance", detail: "Breakdown service." }], exclusions: [], addOns: [], deductibles: [{ amount: 0, note: "No deductible" }], faqs: [] },
  travelCancellation,
  { slug: "travel-assistance", categorySlug: "travel", name: "Travel Assistance", summary: "Emergency medical and repatriation assistance abroad.", fromPremium: 55, benefits: ["Medical emergencies", "Repatriation"], coverages: [{ name: "Assistance", detail: "Worldwide travel support." }], exclusions: [], addOns: [], deductibles: [{ amount: 0, note: "No deductible" }], faqs: [] },
  baggageProtection,
  { slug: "international-travel", categorySlug: "travel", name: "International Travel", summary: "Annual multi-trip cover for frequent travellers.", fromPremium: 190, benefits: ["Unlimited trips", "Up to 92 days each"], coverages: [{ name: "Annual travel", detail: "Multi-trip bundle." }], exclusions: [], addOns: [], deductibles: [{ amount: 100, note: "Standard" }], faqs: [] },
  accidentProtection,
  { slug: "hospital-supplement", categorySlug: "health-accident", name: "Hospital Supplement Demo", summary: "Daily hospital allowance supplementing basic health insurance.", fromPremium: 130, benefits: ["Daily allowance", "Flexible ward choice"], coverages: [{ name: "Hospital", detail: "Inpatient supplement." }], exclusions: [], addOns: [], deductibles: [{ amount: 0, note: "No deductible" }], faqs: [] },
  { slug: "emergency-assistance", categorySlug: "health-accident", name: "Emergency Assistance", summary: "24/7 emergency hotline and coordination services.", fromPremium: 48, benefits: ["24/7 hotline", "Doctor finder"], coverages: [{ name: "Assistance", detail: "Coordination services." }], exclusions: [], addOns: [], deductibles: [{ amount: 0, note: "No deductible" }], faqs: [] },
  businessLiability,
  { slug: "business-property", categorySlug: "business-sme", name: "Business Property", summary: "Cover for business premises, stock and equipment.", fromPremium: 640, benefits: ["Contents and stock", "Business interruption option"], coverages: [{ name: "Property", detail: "Business assets." }], exclusions: [], addOns: [], deductibles: [{ amount: 1000, note: "Standard" }], faqs: [] },
  { slug: "cyber-protection", categorySlug: "business-sme", name: "Cyber Protection", summary: "Cover for data breaches, ransomware and cyber liability.", fromPremium: 420, benefits: ["Breach response", "Ransomware", "Liability"], coverages: [{ name: "Cyber", detail: "First- and third-party cyber." }], exclusions: [], addOns: [], deductibles: [{ amount: 2500, note: "Standard" }], faqs: [] },
  { slug: "equipment-coverage", categorySlug: "business-sme", name: "Equipment Coverage", summary: "All-risk cover for machinery and portable equipment.", fromPremium: 380, benefits: ["Portable equipment", "Breakdown option"], coverages: [{ name: "Equipment", detail: "All-risk machinery." }], exclusions: [], addOns: [], deductibles: [{ amount: 500, note: "Standard" }], faqs: [] },
];

export function getProduct(categorySlug: string, productSlug: string) {
  return products.find((p) => p.categorySlug === categorySlug && p.slug === productSlug);
}

export function getCategoryProducts(categorySlug: string) {
  return products.filter((p) => p.categorySlug === categorySlug);
}

export const faqs = [
  { q: "Is this an official Mobiliar website?", a: "No. This is a software demonstration built for evaluation purposes. It is not affiliated with or endorsed by Mobiliar, and no real insurance is sold here." },
  { q: "Are the prices real?", a: "No. All premiums, coverages and conditions are illustrative demo data and do not represent actual products or prices." },
  { q: "Can I buy a policy here?", a: "You can walk through the full demo workflow — quote, application, simulated payment and claims — but no real contract is created." },
  { q: "Which insurance do I need in Switzerland?", a: "Most households start with personal liability and home contents; vehicle owners need motor liability. Use the finder for a recommendation." },
];

export const articles = [
  { slug: "understanding-deductibles", title: "Understanding deductibles in Swiss insurance", excerpt: "How the CHF 200 / 500 / 1,000 deductible choice changes your premium.", readMinutes: 4 },
  { slug: "liability-insurance-explained", title: "Why personal liability is the most important policy", excerpt: "One accident can cost more than years of premiums.", readMinutes: 5 },
  { slug: "home-contents-checklist", title: "Home contents: how to calculate your sum insured", excerpt: "A room-by-room checklist to avoid underinsurance.", readMinutes: 6 },
  { slug: "travel-insurance-tips", title: "Travel insurance: what is actually covered?", excerpt: "Cancellation vs. baggage vs. assistance — know the difference.", readMinutes: 4 },
];
