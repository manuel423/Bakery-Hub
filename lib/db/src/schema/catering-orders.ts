import { pgTable, text, serial, integer, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const cateringOrdersTable = pgTable("catering_orders", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  eventType: text("event_type").notNull(),
  eventDate: date("event_date", { mode: "string" }).notNull(),
  guestCount: integer("guest_count").notNull(),
  itemsRequested: text("items_requested").notNull(),
  budgetCents: integer("budget_cents"),
  message: text("message"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertCateringOrderSchema = createInsertSchema(
  cateringOrdersTable,
).omit({
  id: true,
  createdAt: true,
  status: true,
});
export type InsertCateringOrder = z.infer<typeof insertCateringOrderSchema>;
export type CateringOrder = typeof cateringOrdersTable.$inferSelect;
