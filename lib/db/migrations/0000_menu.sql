CREATE TYPE "public"."palette" AS ENUM('mauve', 'wine', 'forest', 'copper', 'sea', 'olive');--> statement-breakpoint
CREATE TABLE "courses" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "courses_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"position" integer NOT NULL,
	"wine" text NOT NULL,
	"alcohol_free" text NOT NULL,
	CONSTRAINT "courses_position_unique" UNIQUE("position")
);
--> statement-breakpoint
CREATE TABLE "dishes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "dishes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"course_id" integer NOT NULL,
	"vegetarian" boolean DEFAULT false NOT NULL,
	"name" text NOT NULL,
	"short" text NOT NULL,
	"description" text NOT NULL,
	"photo" text NOT NULL,
	"palette" "palette" NOT NULL,
	CONSTRAINT "dishes_course_vegetarian" UNIQUE("course_id","vegetarian")
);
--> statement-breakpoint
CREATE TABLE "ingredients" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ingredients_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"dish_id" integer NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	"note" text NOT NULL,
	"x" integer NOT NULL,
	"y" integer NOT NULL,
	CONSTRAINT "ingredients_dish_position" UNIQUE("dish_id","position"),
	CONSTRAINT "ingredients_on_photo" CHECK ("ingredients"."x" between 0 and 100 and "ingredients"."y" between 0 and 100)
);
--> statement-breakpoint
ALTER TABLE "dishes" ADD CONSTRAINT "dishes_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_dish_id_dishes_id_fk" FOREIGN KEY ("dish_id") REFERENCES "public"."dishes"("id") ON DELETE cascade ON UPDATE no action;