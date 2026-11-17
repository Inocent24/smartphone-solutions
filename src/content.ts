/**
 * Every string, nav link and image URL on the page lives here, so it can be swapped in one place.
 * DATA comes from the project PRD (docs/PRD.pdf, supplied by the user as text). UI comes from docs/reference-prompt.md.
 *
 * Hard rule from the PRD: the shop does not sell mobile phones. Nothing in this file may present a phone as a product.
 * Anything the PRD does not give (WhatsApp number, hours, phone, email, product prices, photos) is left empty or
 * left blank until the owner confirms it.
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
export const orderMessage = (item: string) => `${GREETING}, I'd like to order: ${item}. Please send me the price.`;

export type Service = {
  name: string;
  description: string;
  /** null means no price is shown */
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
    price: null, // owner asked for no prices on the site (2026-11-15); was MWK 50,000
    confirmed: false,
    whatsapp: quoteMessage("Windows installation"),
  },
  {
    name: "Microsoft Office",
    description: "Microsoft Office installed and set up on your computer.",
    price: null, // owner asked for no prices on the site (2026-11-15); was MWK 40,000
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
// headphones, AirPods, antivirus 1 yr. No prices are given, so none is shown.
// Owner confirmed 2026-11-14 that the shop sells AirPods, so they are listed by name.
const categories: ProductCategory[] = [
  { category: "Chargers & cables", items: ["Chargers", "USB-C charger and cable", "USB-C charger, coiled cable", "Charger with USB-C and Lightning cables", "Cables", "35W adapter"], whatsapp: orderMessage("Chargers and cables") },
  { category: "Protection", items: ["Cases", "Protectors"], whatsapp: orderMessage("Cases and protectors") },
  { category: "Audio", items: ["Headphones", "AirPods", "Wireless earbuds"], whatsapp: orderMessage("Audio accessories") },
  { category: "Computer", items: ["Laptop charger", "White laptop charger"], whatsapp: orderMessage("Laptop charger") },
  { category: "Software", items: ["Antivirus, 1 year"], whatsapp: orderMessage("Antivirus, 1 year") },
];

// URL-safe id for a product category ("Chargers & cables" -> "chargers-cables"), used as its /accessories anchor.
export const categorySlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export type Photo = { src: string; alt: string; w: number; h: number };

// Owner-supplied product photos (Desktop/products, 2026-11-14), keyed by item name. Files live in public/products/.
// 35W adapter and antivirus have no photo yet. The charger photos show 20W adapters, so none is used for the 35W adapter.
const photo = (file: string, alt: string, w: number, h: number): Photo => ({ src: `/products/${file}.webp`, alt, w, h });
export const productPhotos: Record<string, Photo> = {
  Chargers: photo("charger-adapter", "White USB-C power adapter and USB-C to Lightning cable beside their boxes", 619, 1100),
  Headphones: photo("headphones", "Black over-ear wireless headphones", 565, 800),
  Cables: photo("cables", "Braided USB-C charging cables", 877, 1100),
  Cases: photo("cases", "Phone cases in assorted colours laid out on a table", 900, 899),
  Protectors: photo("protectors", "Pack of tempered glass screen protectors", 564, 564),
  AirPods: photo("earbuds", "AirPods in an open white charging case", 619, 1100),
  "Laptop charger": photo("laptop-charger", "Black laptop charger with power cable", 736, 589),
  // the remaining owner photos, listed as their own items so every photo in public/products/ is in the shop
  "USB-C charger and cable": photo("charger-kit", "USB-C wall charger with a USB-C cable", 800, 800),
  "USB-C charger, coiled cable": photo("charger-iphone", "White USB-C charger with a coiled cable", 800, 800),
  "Charger with USB-C and Lightning cables": photo("charger-white", "White wall charger with USB-C and Lightning cables", 680, 680),
  "Wireless earbuds": photo("earbuds-black", "Black wireless earbuds in a charging case with a battery display", 800, 1000),
  "White laptop charger": photo("macbook-charger", "White laptop charger plugged into a laptop", 900, 900),
};
// the same shots, also used as hero cards
export const extraPhotos = {
  chargerKit: productPhotos["USB-C charger and cable"],
  macbookCharger: productPhotos["White laptop charger"],
  earbudsBlack: productPhotos["Wireless earbuds"],
  chargerIphone: productPhotos["USB-C charger, coiled cable"],
  chargerWhite: productPhotos["Charger with USB-C and Lightning cables"],
};

// The one photo shown on each landing-page category card.
const categoryPhotos: Record<string, Photo> = {
  "Chargers & cables": productPhotos.Cables,
  Protection: productPhotos.Cases,
  Audio: productPhotos.AirPods,
  Computer: productPhotos["Laptop charger"],
};

export const content = {
  meta: {
    title: "Smartphone Solutions",
    description: "Phone and computer repairs, software services, printing and electronic accessories in Salima Town, Malawi.",
    servicesDescription:
      "Phone repairs, flashing and supported unlocking, PC and laptop repair, Windows and Microsoft Office, printing, lamination, antivirus and websites in Salima Town, Malawi.",
    accessoriesDescription:
      "Chargers, cables, cases, screen protectors, headphones, earbuds, laptop chargers and antivirus at Kariakoo Complex, Salima Town. We don't sell mobile phones.",
  },

  nav: [
    { label: "Home", href: "#top" },
    { label: "Services", href: "#services" },
    { label: "Accessories", href: "#accessories" },
    { label: "About", href: "#about" },
  ],

  hero: {
    brand: "Smartphone Solutions",
    headingLines: ["Phone &", "computer", "repairs"],
    tagline: "Repairs, software installs, phone and computer accessories.",
    contactLabel: "Contact us",
    contactHref: waLink(`${GREETING}, I have a question.`),
  },

  // Two owner-supplied promo photos shown straight after the hero (replaced the marquee, 2026-11-14). Files in public/promo/.
  promo: {
    // Each photo is a WhatsApp link: headphones order, A3 printing quote.
    // The headphones photo (owner-supplied, 2026-11-14) was padded to a square with its own white background.
    photos: [
      {
        src: "/promo/headphones-on-phone.webp",
        alt: "Man wearing over-ear wireless headphones, standing on a giant phone screen playing music",
        w: 1000,
        h: 1000,
        label: "Order headphones on WhatsApp",
        href: waLink(orderMessage("Headphones")),
      },
      {
        src: "/promo/a3-art-paper.webp",
        alt: "A3 colour printing on art paper: printed brochures on a stack of paper",
        w: 1000,
        h: 1000,
        label: "Ask for an A3 printing quote on WhatsApp",
        href: waLink(quoteMessage("A3 colour printing")),
      },
    ] satisfies (Photo & { label: string; href: string })[],
  },

  about: {
    heading: "About us",
    body: "Smartphone Solutions is a phone and computer repair shop at Kariakoo Complex in Salima Town, Malawi.",
    // Owner-supplied photo (2026-11-14). Illustrative only: we repair phones, we don't sell them.
    image: { src: "/about/duo-fold.webp", alt: "A folding phone shown from the back and opened flat", w: 1000, h: 1000 },
  },

  services: {
    heading: "Services",
    items: services,
    // the four shown as cards on the landing page; every service is listed on /services
    featured: ["Phone repairs", "PC and laptop repair", "A3 colour printing", "Website design and hosting"],
    allLabel: "See all services",
    allHeading: "All services",
    // Owner-supplied pictures for the /services groups (2026-11-14). Files in public/services/.
    photos: {
      repairs: { src: "/services/cracked-screens.webp", alt: "A laptop and a phone with cracked screens on a wooden desk", w: 1200, h: 676 },
      software: { src: "/services/software-install.webp", alt: "A laptop with app icons streaming onto its screen during a software install", w: 736, h: 736 },
    },
    // groups for the /services page; every service name appears in exactly one group
    groups: [
      { id: "repairs", name: "Repairs", items: ["Phone repairs", "Flashing, firmware and supported unlocking", "PC and laptop repair"] },
      { id: "software", name: "Software", items: ["Windows installation", "Microsoft Office", "Antivirus, including Kaspersky"] },
      { id: "printing", name: "Printing", items: ["A3 colour printing", "A4 and A3 lamination"] },
      { id: "websites", name: "Websites", items: ["Website design and hosting"] },
    ],
  },

  accessories: {
    heading: "Accessories",
    ctaLabel: "Order on WhatsApp",
    categories,
    photos: productPhotos,
    categoryPhotos,
    // the four shown as cards on the landing page; every product is listed on /accessories
    featured: ["Chargers & cables", "Protection", "Audio", "Computer"],
    allLabel: "See all accessories",
    allHeading: "Smartphone Solutions Shop",
  },

  contact: {
    // screen-reader-only footer heading; not "Contact", which the visible Contact column already says (ui-ux-pro-max review, 2026-11-15)
    heading: "Visit and contact us",
    address: "Kariakoo Complex, Salima Town, Malawi",
    mapsCode: "6F64+RCJ",
    mapsLabel: "Find us",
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
