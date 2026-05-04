import {
  db,
  productsTable,
  locationsTable,
  promoCodesTable,
} from "@workspace/db";

const BASE = "/elissa-images";

const products = [
  {
    name: "Makroud Royal",
    slug: "makroud-royal",
    description:
      "Le diamant emblématique de la Tunisie, semoule dorée fourrée d'une pâte de dattes Deglet Nour confite et glacée au miel d'oranger.",
    category: "Dattes & Miel",
    price: "18.50",
    imageUrl: `${BASE}/makroud.png`,
    modelEmoji: "♦",
    ingredients: [
      "Semoule de blé",
      "Dattes Deglet Nour",
      "Miel d'oranger",
      "Beurre clarifié",
      "Cannelle",
    ],
    prepTimeMinutes: 90,
    servings: 12,
    spiceLevel: 1,
    glutenFree: false,
    vegan: false,
    featured: true,
    accentColor: "#C9842A",
  },
  {
    name: "Baklava Tunisien",
    slug: "baklava-tunisien",
    description:
      "Mille-feuilles de filo croustillants étagés avec pistaches concassées de Sicile et imbibés d'un sirop d'eau de fleur d'oranger.",
    category: "Filo & Pistache",
    price: "22.00",
    imageUrl: `${BASE}/baklava.png`,
    modelEmoji: "▦",
    ingredients: [
      "Pâte filo",
      "Pistaches de Sicile",
      "Eau de fleur d'oranger",
      "Sucre",
      "Beurre clarifié",
    ],
    prepTimeMinutes: 75,
    servings: 16,
    spiceLevel: 0,
    glutenFree: false,
    vegan: false,
    featured: true,
    accentColor: "#7A8E3A",
  },
  {
    name: "Samsa aux Amandes",
    slug: "samsa-amandes",
    description:
      "Triangles dorés de pâte filo gorgés d'amandes broyées et de sésame torréfié, glacés au sirop parfumé.",
    category: "Filo & Pistache",
    price: "16.00",
    imageUrl: `${BASE}/samsa.png`,
    modelEmoji: "▲",
    ingredients: [
      "Pâte filo",
      "Amandes",
      "Sésame torréfié",
      "Eau de rose",
      "Miel",
    ],
    prepTimeMinutes: 60,
    servings: 14,
    spiceLevel: 0,
    glutenFree: false,
    vegan: true,
    featured: true,
    accentColor: "#B8651F",
  },
  {
    name: "Kaak Warka",
    slug: "kaak-warka",
    description:
      "Anneaux délicats de warka dentelée renfermant une pâte d'amande à la rose, parfum royal de Tunis.",
    category: "Filo & Pistache",
    price: "20.00",
    imageUrl: `${BASE}/kaak.png`,
    modelEmoji: "○",
    ingredients: ["Warka", "Amandes", "Eau de rose", "Sucre glace", "Pistache"],
    prepTimeMinutes: 80,
    servings: 10,
    spiceLevel: 0,
    glutenFree: false,
    vegan: false,
    featured: true,
    accentColor: "#A8527A",
  },
  {
    name: "Ghraiba Sablée",
    slug: "ghraiba-sablee",
    description:
      "Sablés tunisiens fondants à la farine de pois chiches, parfumés à l'eau de rose et saupoudrés de sucre glace.",
    category: "Sablés & Sucre",
    price: "14.00",
    imageUrl: `${BASE}/ghraiba.png`,
    modelEmoji: "●",
    ingredients: [
      "Farine de pois chiches",
      "Beurre",
      "Sucre glace",
      "Eau de rose",
    ],
    prepTimeMinutes: 45,
    servings: 18,
    spiceLevel: 0,
    glutenFree: true,
    vegan: false,
    featured: false,
    accentColor: "#E8C9A0",
  },
  {
    name: "Zlebia Carthage",
    slug: "zlebia-carthage",
    description:
      "Spirales croustillantes plongées dans un sirop de safran doré, hommage aux marchés de Carthage.",
    category: "Sirops & Safran",
    price: "12.00",
    imageUrl: `${BASE}/zlebia.png`,
    modelEmoji: "◉",
    ingredients: [
      "Farine",
      "Safran",
      "Sucre",
      "Eau de fleur d'oranger",
      "Levure",
    ],
    prepTimeMinutes: 50,
    servings: 8,
    spiceLevel: 1,
    glutenFree: false,
    vegan: true,
    featured: true,
    accentColor: "#D9A11A",
  },
  {
    name: "Mlabes Pistache",
    slug: "mlabes-pistache",
    description:
      "Confiseries pastel d'amandes et pistaches enrobées de sucre cristallisé, le bonbon de mariage tunisien.",
    category: "Confiseries",
    price: "24.00",
    imageUrl: `${BASE}/mlabes.png`,
    modelEmoji: "◆",
    ingredients: ["Amandes", "Pistaches", "Sucre", "Gomme arabique"],
    prepTimeMinutes: 120,
    servings: 20,
    spiceLevel: 0,
    glutenFree: true,
    vegan: true,
    featured: false,
    accentColor: "#C8B8E0",
  },
  {
    name: "Bouza Sidi Bou",
    slug: "bouza-sidi-bou",
    description:
      "Crème onctueuse de sorgho parsemée de pignons grillés et de cannelle, douceur des cafés bleus de Sidi Bou Saïd.",
    category: "Crèmes & Sorgho",
    price: "10.00",
    imageUrl: `${BASE}/bouza.png`,
    modelEmoji: "◐",
    ingredients: ["Sorgho", "Lait", "Sucre", "Pignons", "Cannelle"],
    prepTimeMinutes: 30,
    servings: 4,
    spiceLevel: 0,
    glutenFree: true,
    vegan: false,
    featured: false,
    accentColor: "#5C8AB8",
  },
];

const locations = [
  {
    name: "Elissa Tunis Centre",
    city: "Tunis",
    address: "12 Avenue Habib Bourguiba, 1000 Tunis",
    phone: "+216 71 245 800",
    latitude: "36.800290",
    longitude: "10.183750",
    deliveryFee: "5.00",
    freeDeliveryThreshold: "80.00",
    estimatedDeliveryMinutes: 35,
  },
  {
    name: "Elissa Sidi Bou Saïd",
    city: "Sidi Bou Saïd",
    address: "Rue Habib Thameur, 2026 Sidi Bou Saïd",
    phone: "+216 71 740 220",
    latitude: "36.870280",
    longitude: "10.347930",
    deliveryFee: "7.00",
    freeDeliveryThreshold: "100.00",
    estimatedDeliveryMinutes: 50,
  },
  {
    name: "Elissa Carthage",
    city: "Carthage",
    address: "Avenue de la République, 2016 Carthage",
    phone: "+216 71 730 410",
    latitude: "36.852280",
    longitude: "10.323130",
    deliveryFee: "6.00",
    freeDeliveryThreshold: "90.00",
    estimatedDeliveryMinutes: 45,
  },
  {
    name: "Elissa La Marsa",
    city: "La Marsa",
    address: "Rue du Maroc, 2078 La Marsa",
    phone: "+216 71 775 102",
    latitude: "36.878090",
    longitude: "10.323810",
    deliveryFee: "8.00",
    freeDeliveryThreshold: "110.00",
    estimatedDeliveryMinutes: 55,
  },
  {
    name: "Elissa Hammamet",
    city: "Hammamet",
    address: "Avenue de la Libération, 8050 Hammamet",
    phone: "+216 72 280 540",
    latitude: "36.405900",
    longitude: "10.612900",
    deliveryFee: "12.00",
    freeDeliveryThreshold: "150.00",
    estimatedDeliveryMinutes: 90,
  },
];

const promoCodes = [
  {
    code: "BIENVENUE5",
    discountType: "amount",
    discountValue: "5.00",
    minSubtotal: "30.00",
    active: true,
  },
  {
    code: "ELISSA10",
    discountType: "percent",
    discountValue: "10.00",
    minSubtotal: "50.00",
    active: true,
  },
  {
    code: "CARTHAGE20",
    discountType: "percent",
    discountValue: "20.00",
    minSubtotal: "100.00",
    active: true,
  },
];

async function main() {
  console.log("Seeding Elissa data...");

  await db.delete(productsTable);
  await db.delete(locationsTable);
  await db.delete(promoCodesTable);

  await db.insert(productsTable).values(products);
  await db.insert(locationsTable).values(locations);
  await db.insert(promoCodesTable).values(promoCodes);

  console.log(
    `Seeded: ${products.length} products, ${locations.length} locations, ${promoCodes.length} promo codes.`,
  );
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
