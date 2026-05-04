import { Router, type IRouter } from "express";
import { db, locationsTable } from "@workspace/db";
import { ListLocationsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/locations", async (_req, res): Promise<void> => {
  const rows = await db.select().from(locationsTable).orderBy(locationsTable.id);
  res.json(
    ListLocationsResponse.parse(
      rows.map((l) => ({
        id: l.id,
        name: l.name,
        city: l.city,
        address: l.address,
        phone: l.phone,
        latitude: Number(l.latitude),
        longitude: Number(l.longitude),
        deliveryFee: Number(l.deliveryFee),
        freeDeliveryThreshold: Number(l.freeDeliveryThreshold),
        estimatedDeliveryMinutes: l.estimatedDeliveryMinutes,
      })),
    ),
  );
});

export default router;
