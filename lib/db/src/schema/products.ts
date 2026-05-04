import {
  sqliteTable,
  integer,
  text,
  real,
} from "drizzle-orm/sqlite-core";

export const productsTable = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  price: real("price").notNull(),
  imageUrl: text("image_url").notNull(),
  modelEmoji: text("model_emoji").notNull(),
  ingredients: text("ingredients").notNull(), // stored as JSON string
  prepTimeMinutes: integer("prep_time_minutes").notNull(),
  servings: integer("servings").notNull(),
  spiceLevel: integer("spice_level").notNull().default(0),
  glutenFree: integer("gluten_free", { mode: "boolean" }).notNull().default(false),
  vegan: integer("vegan", { mode: "boolean" }).notNull().default(false),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  accentColor: text("accent_color").notNull(),
  createdAt: text("created_at").notNull().default("CURRENT_TIMESTAMP"),
});

export type Product = typeof productsTable.$inferSelect;
export type InsertProduct = typeof productsTable.$inferInsert;