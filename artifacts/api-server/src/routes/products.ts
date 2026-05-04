import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  GetProductParams,
  GetProductResponse,
  ListProductsResponse,
  ListFeaturedProductsResponse,
  ListCategoriesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeProduct(p: typeof productsTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    category: p.category,
    price: Number(p.price),
    imageUrl: p.imageUrl,
    modelEmoji: p.modelEmoji,
    ingredients: typeof p.ingredients === "string" ? JSON.parse(p.ingredients) : p.ingredients,
    prepTimeMinutes: p.prepTimeMinutes,
    servings: p.servings,
    spiceLevel: p.spiceLevel,
    glutenFree: p.glutenFree,
    vegan: p.vegan,
    featured: p.featured,
    accentColor: p.accentColor,
  };
}

router.get("/products", async (req, res): Promise<void> => {
  const params = ListProductsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = params.data.category
    ? await db
        .select()
        .from(productsTable)
        .where(eq(productsTable.category, params.data.category))
        .orderBy(productsTable.id)
    : await db.select().from(productsTable).orderBy(productsTable.id);

  res.json(ListProductsResponse.parse(rows.map(serializeProduct)));
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.featured, true))
    .orderBy(productsTable.id);

  res.json(ListFeaturedProductsResponse.parse(rows.map(serializeProduct)));
});

router.get("/products/categories", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      category: productsTable.category,
      count: sql<number>`cast(count(*) as integer)`,
    })
    .from(productsTable)
    .groupBy(productsTable.category)
    .orderBy(productsTable.category);

  res.json(ListCategoriesResponse.parse(rows));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(GetProductResponse.parse(serializeProduct(row)));
});

export default router;
