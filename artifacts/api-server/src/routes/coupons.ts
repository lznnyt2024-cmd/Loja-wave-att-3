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

  const { code, priceCents } = query.data;

  const [coupon] = await db
    .select()
    .from(couponsTable)
    .where(eq(couponsTable.code, code.toUpperCase()));

  if (!coupon) {
    res.json({ valid: false, discountCents: 0, message: "Cupom não encontrado.", coupon: null });
    return;
  }
  if (!coupon.active) {
    res.json({ valid: false, discountCents: 0, message: "Cupom desativado.", coupon: null });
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

  let discountCents = 0;
  if (coupon.discountType === "PERCENT") {
    discountCents = Math.round((priceCents * coupon.discountValue) / 100);
  } else {
    discountCents = Math.min(coupon.discountValue, priceCents);
  }

  res.json({
    valid: true,
    discountCents,
    message: `Cupom aplicado! ${coupon.discountType === "PERCENT" ? `${coupon.discountValue}% de desconto` : `R$ ${(coupon.discountValue / 100).toFixed(2)} de desconto`}`,
    coupon,
  });
});

// POST /coupons
router.post("/coupons", async (req, res) => {
  const body = CreateCouponBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body", details: body.error.flatten() });
    return;
  }

  // Normalize code to uppercase
  const [created] = await db
    .insert(couponsTable)
    .values({ ...body.data, code: body.data.code.toUpperCase() })
    .returning();
  res.status(201).json(created);
});

// PATCH /coupons/:id
router.patch("/coupons/:id", async (req, res) => {
  const params = UpdateCouponParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid coupon ID" });
    return;
  }

  const body = UpdateCouponBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body", details: body.error.flatten() });
    return;
  }

  const updateData = {
    ...body.data,
    ...(body.data.code ? { code: body.data.code.toUpperCase() } : {}),
  };

  const [updated] = await db
    .update(couponsTable)
    .set(updateData)
    .where(eq(couponsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Coupon not found" });
    return;
  }

  res.json(updated);
});

// DELETE /coupons/:id
router.delete("/coupons/:id", async (req, res) => {
  const params = DeleteCouponParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid coupon ID" });
    return;
  }

  const [deleted] = await db
    .delete(couponsTable)
    .where(eq(couponsTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Coupon not found" });
    return;
  }

  res.status(204).send();
});

export default router;
