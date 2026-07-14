import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, storeSettingsTable } from "@workspace/db";

const router: IRouter = Router();

async function getSetting(key: string): Promise<string | null> {
  const [row] = await db
    .select()
    .from(storeSettingsTable)
    .where(eq(storeSettingsTable.key, key));
  return row?.value ?? null;
}

async function setSetting(key: string, value: string | null): Promise<void> {
  await db
    .insert(storeSettingsTable)
    .values({ key, value })
    .onConflictDoUpdate({
      target: storeSettingsTable.key,
      set: { value, updatedAt: new Date() },
    });
}

// GET /settings
router.get("/settings", async (_req, res) => {
  const logoUrl = await getSetting("logoUrl");
  res.json({ logoUrl });
});

// PATCH /settings
router.patch("/settings", async (req, res) => {
  const { logoUrl } = req.body;
  if (logoUrl !== undefined) {
    await setSetting("logoUrl", logoUrl ?? null);
  }
  const updated = await getSetting("logoUrl");
  res.json({ logoUrl: updated });
});

export default router;
