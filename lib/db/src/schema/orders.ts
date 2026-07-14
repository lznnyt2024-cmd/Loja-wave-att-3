import { pgTable, serial, integer, text, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { productsTable } from "./products";

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => productsTable.id),
  productName: text("product_name").notNull(),
  priceCents: integer("price_cents").notNull(),
  quantity: integer("quantity").notNull().default(1),
  totalCents: integer("total_cents").notNull(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email"),
  discordUsername: text("discord_username"),
  cityId: text("city_id"),
  couponCode: text("coupon_code"),
  discountCents: integer("discount_cents").notNull().default(0),
  status: text("status").notNull().default("PENDING"),
  checkoutUrl: text("checkout_url"),
  abacatePayBillingId: text("abacatepay_billing_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
