import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, couponsTable } from "@workspace/db";
import {
  CreateCouponBody,
  ValidateCouponQueryParams,
  UpdateCouponParams,
  UpdateCouponBody,
  DeleteCouponParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// GET /coupons
router.get("/coupons", async (_req, res) => {
  const rows = await db
    .select()
    .from(couponsTable)
    .orderBy(couponsTable.createdAt);
  res.json(rows);
});

// GET /coupons/validate  — must be before /:id
router.get("/coupons/validate", async (req, res) => {
  const query = ValidateCouponQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Missing code or priceCents" });
    return;
  }

  const { code, priceCents, productId, category } = query.data;

  const [coupon] = await db
    .select()
    .from(couponsTable)
    .where(eq(couponsTable.code, code.toUpperCase()));

  if (!coupon) {
    res.json({ valid: false, discountCents: 0, message: "Cupom inválido.", coupon: null });
    return;
  }
  if (!coupon.active) {
    res.json({ valid: false, discountCents: 0, message: "Cupom inativo.", coupon: null });
    return;
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    res.json({ valid: false, discountCents: 0, message: "Cupom expirado.", coupon: null });
    return;
  }
  if (coupon.maxUses > 0 && coupon.currentUses >= coupon.maxUses) {
    res.json({ valid: false, discountCents: 0, message: "Cupom esgotado.", coupon: null });
    return;
  }

  // Scope enforcement
  if (coupon.targetType === "PRODUCTS") {
    const slugs = coupon.targetSlugs ?? [];
    if (!productId || !slugs.includes(String(productId))) {
      res.json({ valid: false, discountCents: 0, message: "Cupom não aplicável a este produto.", coupon: null });
      return;
    }
  }
  if (coupon.targetType === "CATEGORIES") {
    const slugs = coupon.targetSlugs ?? [];
    if (!category || !slugs.includes(category)) {
      res.json({ valid: false, discountCents: 0, message: "Cupom não aplicável a esta categoria.", coupon: null });
      return;
    }
  }

  let discountCents = 0;
  if (coupon.discountType === "PERCENT") {
    discountCents = Math.round((priceCents * coupon.discountValue) / 100);
  } else {
    discountCents = Math.min(coupon.discountValue, priceCents);
  }

  const label =
    coupon.discountType === "PERCENT"
      ? `${coupon.discountValue}% de desconto`
      : `R$ ${(coupon.discountValue / 100).toFixed(2)} de desconto`;

  res.json({
    valid: true,
    discountCents,
    message: `Cupom aplicado! ${label}`,
    coupon,
  });
});

// POST /coupons
router.post("/coupons", async (req, res) => {
  const body = CreateCouponBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Dados inválidos", details: body.error.flatten() });
    return;
  }

  try {
    const [created] = await db
      .insert(couponsTable)
      .values({ ...body.data, code: body.data.code.toUpperCase() })
      .returning();
    res.status(201).json(created);
  } catch (err: any) {
    if (err.code === "23505") {
      res.status(409).json({ error: "duplicate_code", message: "Este código de cupom já está em uso." });
    } else {
      throw err;
    }
  }
});

// PATCH /coupons/:id
router.patch("/coupons/:id", async (req, res) => {
  const params = UpdateCouponParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const body = UpdateCouponBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Dados inválidos", details: body.error.flatten() });
    return;
  }

  const updateData = {
    ...body.data,
    ...(body.data.code ? { code: body.data.code.toUpperCase() } : {}),
  };

  try {
    const [updated] = await db
      .update(couponsTable)
      .set(updateData)
      .where(eq(couponsTable.id, params.data.id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Cupom não encontrado" });
      return;
    }

    res.json(updated);
  } catch (err: any) {
    if (err.code === "23505") {
      res.status(409).json({ error: "duplicate_code", message: "Este código de cupom já está em uso." });
    } else {
      throw err;
    }
  }
});

// DELETE /coupons/:id
router.delete("/coupons/:id", async (req, res) => {
  const params = DeleteCouponParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const [deleted] = await db
    .delete(couponsTable)
    .where(eq(couponsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Cupom não encontrado" });
    return;
  }

  res.status(204).send();
});

export default router;
