import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, promoCodesTable } from "@workspace/db";
import {
  ValidatePromoCodeBody,
  ValidatePromoCodeResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/promo-codes/validate", async (req, res): Promise<void> => {
  const parsed = ValidatePromoCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const codeUpper = parsed.data.code.trim().toUpperCase();
  const [row] = await db
    .select()
    .from(promoCodesTable)
    .where(eq(promoCodesTable.code, codeUpper));

  if (!row || !row.active) {
    res.status(404).json({ error: "Code promo introuvable" });
    return;
  }

  const subtotal = Number(parsed.data.subtotal);
  const minSubtotal = Number(row.minSubtotal);

  if (subtotal < minSubtotal) {
    res.json(
      ValidatePromoCodeResponse.parse({
        valid: false,
        code: row.code,
        discountType: row.discountType,
        discountValue: Number(row.discountValue),
        discountAmount: 0,
        message: `Sous-total minimum de ${minSubtotal.toFixed(2)} DT requis`,
      }),
    );
    return;
  }

  let discountAmount = 0;
  if (row.discountType === "percent") {
    discountAmount = (subtotal * Number(row.discountValue)) / 100;
  } else {
    discountAmount = Number(row.discountValue);
  }
  discountAmount = Math.min(discountAmount, subtotal);

  res.json(
    ValidatePromoCodeResponse.parse({
      valid: true,
      code: row.code,
      discountType: row.discountType,
      discountValue: Number(row.discountValue),
      discountAmount: Number(discountAmount.toFixed(2)),
      message: `Réduction de ${discountAmount.toFixed(2)} DT appliquée`,
    }),
  );
});

export default router;
