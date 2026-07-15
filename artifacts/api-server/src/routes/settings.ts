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
  const [logoUrl, bannerText] = await Promise.all([
    getSetting("logoUrl"),
    getSetting("bannerText"),
  ]);
  res.json({ logoUrl, bannerText });
});

// PATCH /settings
router.patch("/settings", async (req, res) => {
  const { logoUrl, bannerText } = req.body;
  const ops: Promise<void>[] = [];
  if (logoUrl !== undefined) ops.push(setSetting("logoUrl", logoUrl ?? null));
  if (bannerText !== undefined) ops.push(setSetting("bannerText", bannerText ?? null));
  await Promise.all(ops);
  const [updatedLogo, updatedBanner] = await Promise.all([
    getSetting("logoUrl"),
    getSetting("bannerText"),
  ]);
  res.json({ logoUrl: updatedLogo, bannerText: updatedBanner });
});

export default router;
