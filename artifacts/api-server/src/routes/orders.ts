import { Router, type IRouter } from "express";
import { eq, inArray } from "drizzle-orm";
import {
  db,
  ordersTable,
  orderItemsTable,
  productsTable,
  locationsTable,
  promoCodesTable,
} from "@workspace/db";
import {
  CreateOrderBody,
  GetOrderParams,
  GetOrderResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function loadOrder(id: number) {
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, id));
  if (!order) return null;
  const items = await db
    .select()
    .from(orderItemsTable)
    .where(eq(orderItemsTable.orderId, id));
  const [location] = await db
    .select()
    .from(locationsTable)
    .where(eq(locationsTable.id, order.locationId));
  return {
    id: order.id,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    deliveryAddress: order.deliveryAddress,
    deliveryCity: order.deliveryCity,
    deliveryNotes: order.deliveryNotes,
    locationId: order.locationId,
    locationName: location?.name ?? "Boutique Elissa",
    promoCode: order.promoCode,
    discountAmount: Number(order.discountAmount),
    subtotal: Number(order.subtotal),
    deliveryFee: Number(order.deliveryFee),
    total: Number(order.total),
    paymentMethod: order.paymentMethod,
    cardLast4: order.cardLast4,
    status: order.status,
    items: items.map((it) => ({
      id: it.id,
      productId: it.productId,
      productName: it.productName,
      quantity: it.quantity,
      unitPrice: Number(it.unitPrice),
      lineTotal: Number(it.lineTotal),
    })),
    createdAt: order.createdAt,
  };
}

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;

  if (!data.items.length) {
    res.status(400).json({ error: "Aucun produit dans la commande" });
    return;
  }

  const productIds = data.items.map((i) => i.productId);
  const products = await db
    .select()
    .from(productsTable)
    .where(inArray(productsTable.id, productIds));

  if (products.length !== new Set(productIds).size) {
    res.status(400).json({ error: "Produit introuvable" });
    return;
  }

  const productMap = new Map(products.map((p) => [p.id, p]));

  let subtotal = 0;
  const lineRows: {
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[] = [];
  for (const item of data.items) {
    const p = productMap.get(item.productId);
    if (!p) {
      res.status(400).json({ error: "Produit introuvable" });
      return;
    }
    if (item.quantity <= 0) {
      res.status(400).json({ error: "Quantité invalide" });
      return;
    }
    const unitPrice = Number(p.price);
    const lineTotal = unitPrice * item.quantity;
    subtotal += lineTotal;
    lineRows.push({
      productId: p.id,
      productName: p.name,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
    });
  }
  subtotal = Number(subtotal.toFixed(2));

  const [location] = await db
    .select()
    .from(locationsTable)
    .where(eq(locationsTable.id, data.locationId));
  if (!location) {
    res.status(400).json({ error: "Lieu de livraison introuvable" });
    return;
  }

  let deliveryFee = Number(location.deliveryFee);
  const freeThreshold = Number(location.freeDeliveryThreshold);
  if (freeThreshold > 0 && subtotal >= freeThreshold) {
    deliveryFee = 0;
  }

  let discountAmount = 0;
  let appliedPromo: string | null = null;
  if (data.promoCode) {
    const [promo] = await db
      .select()
      .from(promoCodesTable)
      .where(eq(promoCodesTable.code, data.promoCode.trim().toUpperCase()));
    if (promo && promo.active) {
      const minSubtotal = Number(promo.minSubtotal);
      if (subtotal >= minSubtotal) {
        if (promo.discountType === "percent") {
          discountAmount = (subtotal * Number(promo.discountValue)) / 100;
        } else {
          discountAmount = Number(promo.discountValue);
        }
        discountAmount = Math.min(discountAmount, subtotal);
        appliedPromo = promo.code;
      }
    }
  }
  discountAmount = Number(discountAmount.toFixed(2));

  const total = Number((subtotal - discountAmount + deliveryFee).toFixed(2));

  const result = db
  .insert(ordersTable)
  .values({
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    customerPhone: data.customerPhone,
    deliveryAddress: data.deliveryAddress,
    deliveryCity: data.deliveryCity,
    deliveryNotes: data.deliveryNotes ?? null,
    locationId: data.locationId,
    promoCode: appliedPromo,
    discountAmount: discountAmount.toString(),
    subtotal: subtotal.toString(),
    deliveryFee: deliveryFee.toString(),
    total: total.toString(),
    paymentMethod: data.paymentMethod,
    cardLast4: data.cardLast4 ?? null,
    status: "confirmed",
  })
  .run();

const order = { id: Number(result.lastInsertRowid) };

  await db.insert(orderItemsTable).values(
    lineRows.map((l) => ({
      orderId: order.id,
      productId: l.productId,
      productName: l.productName,
      quantity: l.quantity,
      unitPrice: l.unitPrice.toString(),
      lineTotal: l.lineTotal.toString(),
    })),
  );

  const full = await loadOrder(order.id);
  res.status(201).json(GetOrderResponse.parse(full));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const order = await loadOrder(params.data.id);
  if (!order) {
    res.status(404).json({ error: "Commande introuvable" });
    return;
  }

  res.json(GetOrderResponse.parse(order));
});

export default router;
