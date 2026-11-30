CREATE TYPE "public"."customer_type" AS ENUM('student', 'teacher');--> statement-breakpoint
ALTER TABLE "marketing_messages" ADD COLUMN "provider_message_id" text;--> statement-breakpoint
ALTER TABLE "marketing_messages" ADD COLUMN "sandbox_tested_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "customer_type" "customer_type" DEFAULT 'student' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "subtotal_amount" integer;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "discount_amount" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "discount_id" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_discount_id_user_discounts_id_fk" FOREIGN KEY ("discount_id") REFERENCES "public"."user_discounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_discount_id_unique" UNIQUE("discount_id");