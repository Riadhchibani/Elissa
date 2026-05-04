import "dotenv/config";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.resolve(__dirname, "database.db"));

db.pragma("foreign_keys = ON");

// Products
const insertProduct = db.prepare(`
  INSERT OR REPLACE INTO products
    (name, slug, description, category, price, image_url, model_emoji,
     ingredients, prep_time_minutes, servings, spice_level,
     gluten_free, vegan, featured, accent_color)
  VALUES
    (@name, @slug, @description, @category, @price, @imageUrl, @modelEmoji,
     @ingredients, @prepTimeMinutes, @servings, @spiceLevel,
     @glutenFree, @vegan, @featured, @accentColor)
`);

const products = [
  { name: "Makroud Royal", slug: "makroud-royal", description: "Le diamant emblématique de la Tunisie, semoule dorée fourrée d'une pâte de dattes Deglet Nour confite et glacée au miel d'oranger.", category: "Dattes & Miel", price: 18.50, imageUrl: "/elissa-images/makroud.png", modelEmoji: "♦", ingredients: JSON.stringify(["Semoule de blé","Dattes Deglet Nour","Miel d'oranger","Beurre clarifié","Cannelle"]), prepTimeMinutes: 90, servings: 12, spiceLevel: 1, glutenFree: 0, vegan: 0, featured: 1, accentColor: "#C9842A" },
  { name: "Baklava Tunisien", slug: "baklava-tunisien", description: "Mille-feuilles de filo croustillants étagés avec pistaches concassées de Sicile et imbibés d'un sirop d'eau de fleur d'oranger.", category: "Filo & Pistache", price: 22.00, imageUrl: "/elissa-images/baklava.png", modelEmoji: "▦", ingredients: JSON.stringify(["Pâte filo","Pistaches de Sicile","Eau de fleur d'oranger","Sucre","Beurre clarifié"]), prepTimeMinutes: 75, servings: 16, spiceLevel: 0, glutenFree: 0, vegan: 0, featured: 1, accentColor: "#7A8E3A" },
  { name: "Samsa aux Amandes", slug: "samsa-amandes", description: "Triangles dorés de pâte filo gorgés d'amandes broyées et de sésame torréfié, glacés au sirop parfumé.", category: "Filo & Pistache", price: 16.00, imageUrl: "/elissa-images/samsa.png", modelEmoji: "▲", ingredients: JSON.stringify(["Pâte filo","Amandes","Sésame torréfié","Eau de rose","Miel"]), prepTimeMinutes: 60, servings: 14, spiceLevel: 0, glutenFree: 0, vegan: 1, featured: 1, accentColor: "#B8651F" },
  { name: "Kaak Warka", slug: "kaak-warka", description: "Anneaux délicats de warka dentelée renfermant une pâte d'amande à la rose, parfum royal de Tunis.", category: "Filo & Pistache", price: 20.00, imageUrl: "/elissa-images/kaak.png", modelEmoji: "○", ingredients: JSON.stringify(["Warka","Amandes","Eau de rose","Sucre glace","Pistache"]), prepTimeMinutes: 80, servings: 10, spiceLevel: 0, glutenFree: 0, vegan: 0, featured: 1, accentColor: "#A8527A" },
  { name: "Ghraiba Sablée", slug: "ghraiba-sablee", description: "Sablés tunisiens fondants à la farine de pois chiches, parfumés à l'eau de rose et saupoudrés de sucre glace.", category: "Sablés & Sucre", price: 14.00, imageUrl: "/elissa-images/ghraiba.png", modelEmoji: "●", ingredients: JSON.stringify(["Farine de pois chiches","Beurre","Sucre glace","Eau de rose"]), prepTimeMinutes: 45, servings: 18, spiceLevel: 0, glutenFree: 1, vegan: 0, featured: 0, accentColor: "#E8C9A0" },
  { name: "Zlebia Carthage", slug: "zlebia-carthage", description: "Spirales croustillantes plongées dans un sirop de safran doré, hommage aux marchés de Carthage.", category: "Sirops & Safran", price: 12.00, imageUrl: "/elissa-images/zlebia.png", modelEmoji: "◉", ingredients: JSON.stringify(["Farine","Safran","Sucre","Eau de fleur d'oranger","Levure"]), prepTimeMinutes: 50, servings: 8, spiceLevel: 1, glutenFree: 0, vegan: 1, featured: 1, accentColor: "#D9A11A" },
  { name: "Mlabes Pistache", slug: "mlabes-pistache", description: "Confiseries pastel d'amandes et pistaches enrobées de sucre cristallisé, le bonbon de mariage tunisien.", category: "Confiseries", price: 24.00, imageUrl: "/elissa-images/mlabes.png", modelEmoji: "◆", ingredients: JSON.stringify(["Amandes","Pistaches","Sucre","Gomme arabique"]), prepTimeMinutes: 120, servings: 20, spiceLevel: 0, glutenFree: 1, vegan: 1, featured: 0, accentColor: "#C8B8E0" },
  { name: "Bouza Sidi Bou", slug: "bouza-sidi-bou", description: "Crème onctueuse de sorgho parsemée de pignons grillés et de cannelle, douceur des cafés bleus de Sidi Bou Saïd.", category: "Crèmes & Sorgho", price: 10.00, imageUrl: "/elissa-images/bouza.png", modelEmoji: "◐", ingredients: JSON.stringify(["Sorgho","Lait","Sucre","Pignons","Cannelle"]), prepTimeMinutes: 30, servings: 4, spiceLevel: 0, glutenFree: 1, vegan: 0, featured: 0, accentColor: "#5C8AB8" },
];

for (const product of products) insertProduct.run(product);
console.log("✅ Products inserted");

// Locations
const insertLocation = db.prepare(`
  INSERT OR REPLACE INTO locations
    (name, city, address, phone, latitude, longitude,
     delivery_fee, free_delivery_threshold, estimated_delivery_minutes)
  VALUES
    (@name, @city, @address, @phone, @latitude, @longitude,
     @deliveryFee, @freeDeliveryThreshold, @estimatedDeliveryMinutes)
`);

const locations = [
  { name: "Elissa Tunis Centre", city: "Tunis", address: "12 Avenue Habib Bourguiba, 1000 Tunis", phone: "+216 71 245 800", latitude: 36.80029, longitude: 10.18375, deliveryFee: 5.00, freeDeliveryThreshold: 80.00, estimatedDeliveryMinutes: 35 },
  { name: "Elissa Sidi Bou Saïd", city: "Sidi Bou Saïd", address: "Rue Habib Thameur, 2026 Sidi Bou Saïd", phone: "+216 71 740 220", latitude: 36.87028, longitude: 10.34793, deliveryFee: 7.00, freeDeliveryThreshold: 100.00, estimatedDeliveryMinutes: 50 },
  { name: "Elissa Carthage", city: "Carthage", address: "Avenue de la République, 2016 Carthage", phone: "+216 71 730 410", latitude: 36.85228, longitude: 10.32313, deliveryFee: 6.00, freeDeliveryThreshold: 90.00, estimatedDeliveryMinutes: 45 },
  { name: "Elissa La Marsa", city: "La Marsa", address: "Rue du Maroc, 2078 La Marsa", phone: "+216 71 775 102", latitude: 36.87809, longitude: 10.32381, deliveryFee: 8.00, freeDeliveryThreshold: 110.00, estimatedDeliveryMinutes: 55 },
  { name: "Elissa Hammamet", city: "Hammamet", address: "Avenue de la Libération, 8050 Hammamet", phone: "+216 72 280 540", latitude: 36.40590, longitude: 10.61290, deliveryFee: 12.00, freeDeliveryThreshold: 150.00, estimatedDeliveryMinutes: 90 },
];

for (const location of locations) insertLocation.run(location);
console.log("✅ Locations inserted");

// Promo codes
const insertPromo = db.prepare(`
  INSERT OR REPLACE INTO promo_codes
    (code, discount_type, discount_value, min_subtotal, active)
  VALUES
    (@code, @discountType, @discountValue, @minSubtotal, @active)
`);

const promoCodes = [
  { code: "BIENVENUE5", discountType: "amount", discountValue: 5.00, minSubtotal: 30.00, active: 1 },
  { code: "ELISSA10", discountType: "percent", discountValue: 10.00, minSubtotal: 50.00, active: 1 },
  { code: "CARTHAGE20", discountType: "percent", discountValue: 20.00, minSubtotal: 100.00, active: 1 },
];

for (const promo of promoCodes) insertPromo.run(promo);
console.log("✅ Promo codes inserted");

db.close();
console.log("🎉 Database seeded successfully!");