CREATE TYPE "public"."blok_typ" AS ENUM('text', 'foto', 'fotky', 'ba');--> statement-breakpoint
CREATE TYPE "public"."media_role" AS ENUM('before', 'after');--> statement-breakpoint
CREATE TYPE "public"."poptavka_stav" AS ENUM('nova', 'v_reseni', 'vyrizena', 'spam');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('superadmin', 'admin', 'editor');--> statement-breakpoint
CREATE TABLE "blok_media" (
	"blok_id" integer NOT NULL,
	"media_id" integer NOT NULL,
	"role" "media_role",
	"poradi" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "blok_media_blok_id_media_id_pk" PRIMARY KEY("blok_id","media_id")
);
--> statement-breakpoint
CREATE TABLE "bloky" (
	"id" serial PRIMARY KEY NOT NULL,
	"realizace_id" integer NOT NULL,
	"poradi" integer DEFAULT 0 NOT NULL,
	"typ" "blok_typ" NOT NULL,
	"h" varchar(240),
	"t" text,
	"popisek" text
);
--> statement-breakpoint
CREATE TABLE "cenik_polozky" (
	"id" serial PRIMARY KEY NOT NULL,
	"sekce_id" integer NOT NULL,
	"nazev" varchar(240) NOT NULL,
	"cena" varchar(80) NOT NULL,
	"jednotka" varchar(80),
	"poznamka" text,
	"orientacni" boolean DEFAULT false NOT NULL,
	"poradi" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cenik_sekce" (
	"id" serial PRIMARY KEY NOT NULL,
	"sluzba_id" integer NOT NULL,
	"nazev" varchar(240) NOT NULL,
	"uvod" text,
	"poznamka" text,
	"poradi" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "faq" (
	"id" serial PRIMARY KEY NOT NULL,
	"sluzba_id" integer,
	"otazka" text NOT NULL,
	"odpoved" text NOT NULL,
	"poradi" integer DEFAULT 0 NOT NULL,
	"publikovano" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "login_pokusy" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255),
	"ip" varchar(64),
	"uspech" boolean NOT NULL,
	"kdy" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" serial PRIMARY KEY NOT NULL,
	"cesta" text NOT NULL,
	"alt_text" text NOT NULL,
	"sirka" integer,
	"vyska" integer,
	"varianty" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "poptavky" (
	"id" serial PRIMARY KEY NOT NULL,
	"jmeno" varchar(160) NOT NULL,
	"telefon" varchar(40) NOT NULL,
	"email" varchar(255),
	"sluzba_id" integer,
	"zprava" text,
	"znacka" varchar(80),
	"model" varchar(120),
	"stav" "poptavka_stav" DEFAULT 'nova' NOT NULL,
	"souhlas_gdpr" timestamp with time zone NOT NULL,
	"souhlas_newsletter" boolean DEFAULT false NOT NULL,
	"zdroj" varchar(160),
	"ip" varchar(64),
	"email_odeslan" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "realizace" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(160) NOT NULL,
	"titulek" varchar(240) NOT NULL,
	"sluzba_id" integer NOT NULL,
	"znacka_id" integer,
	"model" varchar(120),
	"rok_vyroby" integer,
	"datum_realizace" date,
	"popis" text,
	"nahled_media_id" integer,
	"featured" boolean DEFAULT false NOT NULL,
	"poradi" integer DEFAULT 0 NOT NULL,
	"publikovano" boolean DEFAULT true NOT NULL,
	"demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "realizace_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip" varchar(64),
	"ua" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sluzby" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(64) NOT NULL,
	"nazev" varchar(120) NOT NULL,
	"poradi" integer DEFAULT 0 NOT NULL,
	"dodavatel_ico" varchar(16),
	"dodavatel_nazev" varchar(160),
	CONSTRAINT "sluzby_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"jmeno" varchar(120) NOT NULL,
	"hash" text NOT NULL,
	"role" "role" DEFAULT 'editor' NOT NULL,
	"must_change_password" boolean DEFAULT true NOT NULL,
	"totp_secret" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "znacky" (
	"id" serial PRIMARY KEY NOT NULL,
	"nazev" varchar(80) NOT NULL,
	CONSTRAINT "znacky_nazev_unique" UNIQUE("nazev")
);
--> statement-breakpoint
ALTER TABLE "blok_media" ADD CONSTRAINT "blok_media_blok_id_bloky_id_fk" FOREIGN KEY ("blok_id") REFERENCES "public"."bloky"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blok_media" ADD CONSTRAINT "blok_media_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bloky" ADD CONSTRAINT "bloky_realizace_id_realizace_id_fk" FOREIGN KEY ("realizace_id") REFERENCES "public"."realizace"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cenik_polozky" ADD CONSTRAINT "cenik_polozky_sekce_id_cenik_sekce_id_fk" FOREIGN KEY ("sekce_id") REFERENCES "public"."cenik_sekce"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cenik_sekce" ADD CONSTRAINT "cenik_sekce_sluzba_id_sluzby_id_fk" FOREIGN KEY ("sluzba_id") REFERENCES "public"."sluzby"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "faq" ADD CONSTRAINT "faq_sluzba_id_sluzby_id_fk" FOREIGN KEY ("sluzba_id") REFERENCES "public"."sluzby"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poptavky" ADD CONSTRAINT "poptavky_sluzba_id_sluzby_id_fk" FOREIGN KEY ("sluzba_id") REFERENCES "public"."sluzby"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "realizace" ADD CONSTRAINT "realizace_sluzba_id_sluzby_id_fk" FOREIGN KEY ("sluzba_id") REFERENCES "public"."sluzby"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "realizace" ADD CONSTRAINT "realizace_znacka_id_znacky_id_fk" FOREIGN KEY ("znacka_id") REFERENCES "public"."znacky"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "realizace" ADD CONSTRAINT "realizace_nahled_media_id_media_id_fk" FOREIGN KEY ("nahled_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "blok_media_blok_idx" ON "blok_media" USING btree ("blok_id","poradi");--> statement-breakpoint
CREATE INDEX "bloky_realizace_idx" ON "bloky" USING btree ("realizace_id","poradi");--> statement-breakpoint
CREATE INDEX "cenik_polozky_sekce_idx" ON "cenik_polozky" USING btree ("sekce_id","poradi");--> statement-breakpoint
CREATE INDEX "cenik_sekce_sluzba_idx" ON "cenik_sekce" USING btree ("sluzba_id","poradi");--> statement-breakpoint
CREATE INDEX "faq_sluzba_idx" ON "faq" USING btree ("sluzba_id","poradi");--> statement-breakpoint
CREATE INDEX "login_pokusy_kdy_idx" ON "login_pokusy" USING btree ("kdy");--> statement-breakpoint
CREATE INDEX "poptavky_stav_idx" ON "poptavky" USING btree ("stav");--> statement-breakpoint
CREATE INDEX "poptavky_created_idx" ON "poptavky" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "realizace_sluzba_idx" ON "realizace" USING btree ("sluzba_id");--> statement-breakpoint
CREATE INDEX "realizace_datum_idx" ON "realizace" USING btree ("datum_realizace");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");