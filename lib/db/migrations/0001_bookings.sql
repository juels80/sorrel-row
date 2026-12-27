CREATE TYPE "public"."pairing" AS ENUM('none', 'wine', 'alcohol-free');--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "bookings_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"date" date NOT NULL,
	"table_id" integer NOT NULL,
	"party" integer NOT NULL,
	"pairing" "pairing" NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"requests" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bookings_one_per_table" UNIQUE("date","table_id"),
	CONSTRAINT "bookings_party_size" CHECK ("bookings"."party" > 0)
);
--> statement-breakpoint
ALTER TABLE "bookings" ENABLE ROW LEVEL SECURITY;