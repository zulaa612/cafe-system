CREATE TABLE "user_discounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"percentage" integer NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"campaign_date" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	CONSTRAINT "discount_percentage_check" CHECK ("user_discounts"."percentage" IN (5, 10)),
	CONSTRAINT "discount_status_check" CHECK ("user_discounts"."status" IN ('active', 'used', 'expired'))
);
--> statement-breakpoint
ALTER TABLE "user_discounts" ADD CONSTRAINT "user_discounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "user_discount_daily_unique" ON "user_discounts" USING btree ("user_id","campaign_date");