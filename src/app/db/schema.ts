import {
  pgTable,
  uuid,
  varchar,
  boolean,
  timestamp,
  integer,
  text,
  pgEnum,
  index,
  uniqueIndex,
  check,
  date,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),

  clerkId: varchar("clerk_id", { length: 255 }).notNull().unique(),

  name: varchar("name", { length: 100 }).notNull(),

  phone: varchar("phone", { length: 12 }).notNull().unique(),

  role: varchar("role", { length: 20 }).notNull().default("customer"),
  className: varchar("class_name", { length: 50 }),
  roomNumber: varchar("room_number", { length: 20 }),

  isTeacherVerified: boolean("is_teacher_verified").notNull().default(false),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", { length: 150 }).notNull(),

  price: integer("price").notNull(),

  description: text("description"),

  category: varchar("category", {
    length: 100,
  }).notNull(),

  imageUrl: text("image_url"),

  isAvailable: boolean("is_available").notNull().default(true),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

export const userDiscounts = pgTable(
  "user_discounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),

    percentage: integer("percentage").notNull(),

    status: text("status").notNull().default("active"),

    campaignDate: date("campaign_date").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),

    expiresAt: timestamp("expires_at", {
      withTimezone: true,
    }).notNull(),

    usedAt: timestamp("used_at", {
      withTimezone: true,
    }),
  },
  (table) => [
    uniqueIndex("user_discount_daily_unique").on(
      table.userId,
      table.campaignDate,
    ),

    check("discount_percentage_check", sql`${table.percentage} IN (5, 10)`),

    check(
      "discount_status_check",
      sql`${table.status} IN ('active', 'used', 'expired')`,
    ),
  ],
);

export const orderStatus = pgEnum("order_status", [
  "pending",
  "preparing",
  "ready",
  "completed",
  "cancelled",
]);

export const paymentStatus = pgEnum("payment_status", [
  "unpaid",
  "pending",
  "paid",
  "failed",
  "refunded",
]);

export const customerType = pgEnum("customer_type", ["student", "teacher"]);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),

    customerType: customerType("customer_type").notNull().default("student"),

    status: orderStatus("status").notNull().default("pending"),

    paymentStatus: paymentStatus("payment_status").notNull().default("unpaid"),

    wireIntentId: varchar("wire_intent_id", {
      length: 255,
    }).unique(),

    paidAt: timestamp("paid_at", {
      withTimezone: true,
    }),

    subtotalAmount: integer("subtotal_amount"),

    discountAmount: integer("discount_amount").notNull().default(0),

    discountId: uuid("discount_id")
      .unique()
      .references(() => userDiscounts.id),

    totalAmount: integer("total_amount").notNull(),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("orders_user_id_idx").on(table.userId)],
);

export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),

  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id),

  productId: uuid("product_id")
    .notNull()
    .references(() => products.id),

  productName: varchar("product_name", {
    length: 150,
  }).notNull(),

  quantity: integer("quantity").notNull(),

  unitPrice: integer("unit_price").notNull(),

  subtotal: integer("subtotal").notNull(),
});

export const marketingMessages = pgTable("marketing_messages", {
  id: uuid("id").primaryKey().defaultRandom(),

  discountId: uuid("discount_id")
    .notNull()
    .unique()
    .references(() => userDiscounts.id),

  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),

  phone: text("phone").notNull(),

  status: text("status").notNull().default("pending"),

  createdAt: timestamp("created_at", {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),

  sentAt: timestamp("sent_at", {
    withTimezone: true,
  }),

  providerMessageId: text("provider_message_id"),

  sandboxTestedAt: timestamp("sandbox_tested_at", {
    withTimezone: true,
  }),
});
