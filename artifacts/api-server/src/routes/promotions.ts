import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, promotionsTable } from "@workspace/db";

const router: IRouter = Router();

// GET /promotions
router.get("/promotions", async (req, res) => {
  const rows = await db
    .select()
    .from(promotionsTable)
    .orderBy(promotionsTable.createdAt);
  res.json(rows);
});

// GET /promotions/active — must be declared before /promotions/:id
router.get("/promotions/active", async (req, res) => {
  const now = new Date();
  const rows = await db.select().from(promotionsTable);
  const active = rows.filter((p) => {
    if (!p.active) return false;
    if (p.startsAt && p.startsAt > now) return false;
    if (p.endsAt && p.endsAt < now) return false;
    return true;
  });
  res.json(active);
});

// POST /promotions
router.post("/promotions", async (req, res) => {
  const { name, discountType, discountValue, targetType, targetSlugs, active, startsAt, endsAt } = req.body;

  if (!name || !discountType || discountValue == null || !targetType) {
    res.status(400).json({ error: "Missing required fields: name, discountType, discountValue, targetType" });
    return;
  }

  const [created] = await db
    .insert(promotionsTable)
    .values({
      name,
      discountType,
      discountValue: Number(discountValue),
      targetType: targetType ?? "ALL",
      targetSlugs: Array.isArray(targetSlugs) ? targetSlugs : null,
      active: active ?? true,
      startsAt: startsAt ? new Date(startsAt) : null,
      endsAt: endsAt ? new Date(endsAt) : null,
    })
    .returning();

  res.status(201).json(created);
});

// PATCH /promotions/:id
router.patch("/promotions/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid promotion ID" });
    return;
  }

  const { name, discountType, discountValue, targetType, targetSlugs, active, startsAt, endsAt } = req.body;
  const updates: Record<string, unknown> = {};

  if (name !== undefined) updates.name = name;
  if (discountType !== undefined) updates.discountType = discountType;
  if (discountValue !== undefined) updates.discountValue = Number(discountValue);
  if (targetType !== undefined) updates.targetType = targetType;
  if (targetSlugs !== undefined) updates.targetSlugs = Array.isArray(targetSlugs) ? targetSlugs : null;
  if (active !== undefined) updates.active = active;
  if (startsAt !== undefined) updates.startsAt = startsAt ? new Date(startsAt) : null;
  if (endsAt !== undefined) updates.endsAt = endsAt ? new Date(endsAt) : null;

  const [updated] = await db
    .update(promotionsTable)
    .set(updates)
    .where(eq(promotionsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Promotion not found" });
    return;
  }

  res.json(updated);
});

// DELETE /promotions/:id
router.delete("/promotions/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid promotion ID" });
    return;
  }

  const [deleted] = await db
    .delete(promotionsTable)
    .where(eq(promotionsTable.id, id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Promotion not found" });
    return;
  }

  res.status(204).send();
});

export default router;
