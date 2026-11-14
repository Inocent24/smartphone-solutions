/**
 * Every string, nav link and image URL on the page lives here, so it can be swapped in one place.
 * DATA comes from the project PRD (docs/PRD.pdf, supplied by the user as text). UI comes from docs/reference-prompt.md.
 *
 * Hard rule from the PRD: the shop does not sell mobile phones. Nothing in this file may present a phone as a product.
 * Anything the PRD does not give (WhatsApp number, hours, phone, email, product prices, photos) is left empty or
 * shown as "Ask for price" / "Ask for quote" until the owner confirms it.
 */

// TODO(owner): the WhatsApp number is not in the PRD. Digits only with country code, e.g. "2659xxxxxxxx".
// While this is empty every WhatsApp link falls back to the #contact section.
export const whatsappNumber = "";

// TODO(owner): the live web address is not in the PRD. Full origin, no trailing slash, e.g. "https://example.mw".
// While this is empty: no canonical URLs, the sitemap is empty and robots.txt has no Sitemap line.
export const siteUrl: string = "";

/** Builds a WhatsApp link with a prefilled message, or "#contact" while the number is unset. */
export function waLink(message: string): string {
  if (!whatsappNumber) return "#contact";
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

const GREETING = "Hello Smartphone Solutions";
const quoteMessage = (service: string, askModel = false) =>
  `${GREETING}, I'd like a quote for: ${service}.${askModel ? " My phone model is: ___" : ""}`;
const orderMessage = (item: string) => `${GREETING}, I'd like to order: ${item}. Please send me the price.`;

export type Service = {
  name: string;
  description: string;
  /** null means "Ask for quote" */
  price: string | null;
  /** PRD: prices must be confirmed by the owner before launch */
  confirmed: boolean;
  whatsapp: string;
};

const services: Service[] = [
  {
    name: "Phone repairs",
    description: "Cracked screens, dead batteries and software faults. Send your phone model and the issue for a quote.",
    price: null,
    confirmed: false,
    whatsapp: quoteMessage("Phone repair", true),
  },
  {
    name: "Flashing, firmware and supported unlocking",
    description: "Flashing, firmware and supported network unlocking. We check eligibility first.",
    price: null,
    confirmed: false,
    whatsapp: quoteMessage("Flashing, firmware or supported network unlocking", true),
  },
  {
    name: "PC and laptop repair",
    description: "Help for slow or faulty computers and laptops.",
    price: null,
    confirmed: false,
    whatsapp: quoteMessage("PC or laptop repair"),
  },
  {
    name: "Windows installation",
    description: "A fresh Windows installation for your PC or laptop.",
    price: "MWK 50,000",
    confirmed: false,
    whatsapp: quoteMessage("Windows installation"),
  },
  {
    name: "Microsoft Office",
    description: "Microsoft Office installed and set up on your computer.",
    price: "MWK 40,000",
    confirmed: false,
    whatsapp: quoteMessage("Microsoft Office"),
  },
  {
    name: "A3 colour printing",
    description: "A3 colour prints for menus and documents. Send your file and quantity in the WhatsApp chat.",
    price: null,
    confirmed: false,
    whatsapp: quoteMessage("A3 colour printing"),
  },
  {
    name: "A4 and A3 lamination",
    description: "Lamination in A4 and A3 sizes.",
    price: null,
    confirmed: false,
    whatsapp: quoteMessage("A4 or A3 lamination"),
  },
  {
    name: "Antivirus, including Kaspersky",
    description: "Antivirus protection for your computer, including Kaspersky.",
    price: null,
    confirmed: false,
    whatsapp: quoteMessage("Antivirus"),
  },
  {
    name: "Website design and hosting",
    description: "Websites for local businesses, with hosting.",
    price: null,
    confirmed: false,
    whatsapp: quoteMessage("Website design and hosting"),
  },
];

export type ProductCategory = {
  category: string;
  items: string[];
  whatsapp: string;
};

// The PRD says 11 launch items but names nine: chargers, cables, cases, protectors, laptop charger, 35W adapter,
// headphones, AirPods, antivirus 1 yr. No prices are given, so every price reads "Ask for price".
// Brand names are written as "compatible" until the owner confirms genuine stock.
const categories: ProductCategory[] = [
  { category: "Chargers & cables", items: ["Chargers", "Cables", "35W adapter"], whatsapp: orderMessage("Chargers and cables") },
  { category: "Protection", items: ["Cases", "Protectors"], whatsapp: orderMessage("Cases and protectors") },
  { category: "Audio", items: ["Headphones", "AirPods-compatible earbuds"], whatsapp: orderMessage("Audio accessories") },
  { category: "Computer", items: ["Laptop charger"], whatsapp: orderMessage("Laptop charger") },
  { category: "Software", items: ["Antivirus, 1 year"], whatsapp: orderMessage("Antivirus, 1 year") },
];

export type Photo = { src: string; alt: string; w: number; h: number };

// Owner-supplied product photos (Desktop/products, 2026-11-14), keyed by item name. Files live in public/products/.
// Headphones, 35W adapter and antivirus have no photo yet. The kit photo is a 20W charger, so it is not used for the 35W adapter.
const photo = (file: string, alt: string, w: number, h: number): Photo => ({ src: `/products/${file}.webp`, alt, w, h });
export const productPhotos: Record<string, Photo> = {
  Chargers: photo("chargers", "White USB-C wall charger with a charging cable", 680, 680),
  Cables: photo("cables", "Braided USB-C charging cables", 877, 1100),
  Cases: photo("cases", "Phone cases in assorted colours laid out on a table", 900, 899),
  Protectors: photo("protectors", "Pack of tempered glass screen protectors", 564, 564),
  "AirPods-compatible earbuds": photo("earbuds", "White wireless earbuds in an open charging case", 619, 1100),
  "Laptop charger": photo("laptop-charger", "Black laptop charger with power cable", 736, 589),
};
// extra shots used only as hero cards
export const extraPhotos = {
  chargerKit: photo("charger-kit", "USB-C wall charger with a USB-C cable", 800, 800),
};

// The one photo shown on each landing-page category card.
const categoryPhotos: Record<string, Photo> = {
  "Chargers & cables": productPhotos.Cables,
  Protection: productPhotos.Cases,
  Audio: productPhotos["AirPods-compatible earbuds"],
  Computer: productPhotos["Laptop charger"],
};

export const content = {
  meta: {
    title: "Smartphone Solutions",
    description: "Phone and computer repairs, software services, printing and electronic accessories in Salima Town, Malawi.",
    servicesDescription:
      "Phone repairs, flashing and supported unlocking, PC and laptop repair, Windows and Microsoft Office, printing, lamination, antivirus and websites in Salima Town, Malawi.",
    productsDescription:
      "Chargers, cables, cases, screen protectors, headphones, laptop chargers and antivirus at Kariakoo Complex, Salima Town. We don't sell mobile phones.",
  },

  nav: [
    { label: "Home", href: "#top" },
    { label: "Services", href: "#services" },
    { label: "Products", href: "#products" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ],

  hero: {
    brand: "Smartphone Solutions",
    headingLines: ["Phone and", "computer", "repairs"],
    secondaryLabel: "Our services",
    tagline: "Cracked screens, dead batteries and software faults. Send your phone model and the issue for a quote.",
    contactLabel: "Chat on WhatsApp",
    contactHref: waLink(`${GREETING}, I have a question.`),
  },

  // Marquee: name tiles (real service and catalogue names only) alternate with stills of parts rendered from our own 3D model.
  // The renders show phone parts (repair, not a phone for sale). Files live in public/parts/.
  marquee: {
    row1: services.map((s) => s.name),
    row2: categories.flatMap((c) => c.items),
  },

  parts: {
    plateau: { src: "/parts/plateau.webp", alt: "Camera plateau with two lenses, rendered from our 3D phone model", w: 800, h: 405 },
    board: { src: "/parts/board.webp", alt: "Logic board with its main chip, rendered from our 3D phone model", w: 800, h: 402 },
    cells: { src: "/parts/cells.webp", alt: "Battery cell, rendered from our 3D phone model", w: 800, h: 941 },
    display: { src: "/parts/display.webp", alt: "Display panel, rendered from our 3D phone model", w: 800, h: 628 },
    spine: { src: "/parts/spine.webp", alt: "Hinge spine, rendered from our 3D phone model", w: 800, h: 134 },
  },

  about: {
    heading: "About",
    body: "Smartphone Solutions is a phone and computer repair shop at Kariakoo Complex in Salima Town, Malawi. We also offer software services, printing and electronic accessories. We don't sell mobile phones, we fix them. Message us on WhatsApp or come to the counter.",
    contactLabel: "Chat on WhatsApp",
    contactHref: waLink(`${GREETING}, I have a question.`),
    // Owner-supplied photo (2026-11-14). Illustrative only: we repair phones, we don't sell them.
    image: { src: "/about/duo-fold.webp", alt: "A folding phone shown from the back and opened flat", w: 1000, h: 1000 },
  },

  services: {
    heading: "Services",
    askForQuote: "Ask for quote",
    ctaLabel: "Ask on WhatsApp",
    items: services,
    // the four shown as cards on the landing page; every service is listed on /services
    featured: ["Phone repairs", "PC and laptop repair", "A3 colour printing", "Website design and hosting"],
    allLabel: "See all services",
    allHeading: "All services",
  },

  products: {
    heading: "Products",
    ctaLabel: "Order on WhatsApp",
    placeholderNote: "Ask for price",
    categories,
    photos: productPhotos,
    categoryPhotos,
    // the four shown as cards on the landing page; every product is listed on /products
    featured: ["Chargers & cables", "Protection", "Audio", "Computer"],
    allLabel: "See all products",
    allHeading: "Smartphone Solutions Shop",
  },

  contact: {
    heading: "Contact",
    address: "Kariakoo Complex, Salima Town, Malawi",
    mapsCode: "6F64+RCJ",
    mapsHref: "https://www.google.com/maps/search/?api=1&query=6F64%2BRCJ%20Salima",
    reviewLabel: "Leave a review",
    reviewHref: "https://g.page/r/CakCZA5fuiSjEBM/review",
    paymentHeading: "Payment methods",
    payments: ["Airtel Money", "TNM Mpamba", "Bank transfer", "PayPal", "USDT"],
    paymentNote: "Payment details are sent privately on WhatsApp after your order is confirmed.",
    scamNote: "Only pay to details given in the official chat.",
    whatsappLabel: "Chat on WhatsApp",
    whatsappHref: waLink(`${GREETING}, I have a question.`),
  },
} as const;
