import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, ordersTable, productsTable } from "@workspace/db";

const router: IRouter = Router();

// GET /stats/summary
router.get("/stats/summary", async (_req, res) => {
  const [{ productsCount }] = await db
    .select({ productsCount: sql<number>`count(*)::int` })
    .from(productsTable);

  const [{ ordersCount }] = await db
    .select({ ordersCount: sql<number>`count(*)::int` })
    .from(ordersTable);

  const [{ paidOrdersCount }] = await db
    .select({ paidOrdersCount: sql<number>`count(*)::int` })
    .from(ordersTable)
    .where(eq(ordersTable.status, "PAID"));

  const [{ pendingOrdersCount }] = await db
    .select({ pendingOrdersCount: sql<number>`count(*)::int` })
    .from(ordersTable)
    .where(eq(ordersTable.status, "PENDING"));

  const [{ revenuePaidCents }] = await db
    .select({
      revenuePaidCents: sql<number>`coalesce(sum(total_cents), 0)::int`,
    })
    .from(ordersTable)
    .where(eq(ordersTable.status, "PAID"));

  const ordersByCategory = await db
    .select({
      category: productsTable.category,
      count: sql<number>`count(*)::int`,
    })
    .from(ordersTable)
    .innerJoin(productsTable, eq(ordersTable.productId, productsTable.id))
    .groupBy(productsTable.category);

  res.json({
    productsCount,
    ordersCount,
    paidOrdersCount,
    pendingOrdersCount,
    revenuePaidCents,
    ordersByCategory,
  });
});

export default router;
