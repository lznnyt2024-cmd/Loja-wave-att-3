import { pgTable, serial, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const couponsTable = pgTable("coupons", {
  id: serial("id").primaryKey(),
  name: text("name"),                                     // nullable for migration safety; API requires it
  code: text("code").notNull().unique(),
  discountType: text("discount_type").notNull(),          // 'PERCENT' | 'FIXED'
  discountValue: integer("discount_value").notNull(),
  targetType: text("target_type").notNull().default("ALL"), // 'ALL' | 'CATEGORIES' | 'PRODUCTS'
  targetSlugs: text("target_slugs").array(),              // category slugs or product id strings
  usageType: text("usage_type").notNull().default("INDIVIDUAL_AND_CART"), // 'INDIVIDUAL_ONLY' | 'INDIVIDUAL_AND_CART'
  maxUses: integer("max_uses").notNull().default(0),      // 0 = unlimited
  maxPerUser: integer("max_per_user").notNull().default(0), // 0 = unlimited per user
  currentUses: integer("current_uses").notNull().default(0),
  active: boolean("active").notNull().default(true),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCouponSchema = createInsertSchema(couponsTable).omit({ id: true, createdAt: true, currentUses: true });
export type InsertCoupon = z.infer<typeof insertCouponSchema>;
export type Coupon = typeof couponsTable.$inferSelect;
