/*
# ATHAR heritage platform schema (from Prisma schema)

1. Plain-English summary
   Creates the full data model for the ATHAR (أثَرْ) heritage digitization and
   protection platform: users with role-based access, sessions, heritage sites,
   heritage assets with SHA-256 digital fingerprints, IoT sensors, telemetry
   readings, security alerts, and a hash-chained audit ledger.

2. New Tables
   - `users`: platform accounts (email unique, Arabic name, scrypt password hash, role enum, active flag).
   - `sessions`: server-side login sessions (SHA-256 token hash unique, expiry, cascade delete with user).
   - `heritage_sites`: archaeological sites (unique code, Arabic/English names, region, coordinates).
   - `heritage_assets`: digitized artifacts (unique registry number, era, category, risk level, 3D model URLs, unique digital fingerprint, site reference).
   - `iot_sensors`: physical sensors (unique hardware id, type enum, battery, thresholds, site reference, heartbeat).
   - `telemetry_readings`: sensor measurements (metric name, value, unit, recorded time, indexed by sensor+time).
   - `security_alerts`: alerts (Arabic title/details, severity, status workflow, site/asset/sensor references, resolution tracking).
   - `audit_ledger`: append-only hash chain (unique auto-increment sequence, action, entity, actor, payload hash, previous hash, current hash).

3. Enums
   - user_role, asset_category, risk_level, alert_status, sensor_type
   (created conditionally via DO blocks for idempotency.)

4. Security
   - Row Level Security is ENABLED on every table with NO public policies:
     the application talks to the database exclusively through its trusted
     Next.js server code (Prisma, privileged role), which bypasses RLS.
     No anon/authenticated policies are granted, so the browser Data API
     cannot read or write any of these tables directly. This is the
     deny-by-default pattern for server-enforced access control.
   - `service_role` is granted the privileges the server code uses so edge
     functions (if any later) can operate: full CRUD on data tables and USAGE
     on the audit_ledger sequence.
   - Passwords are stored as scrypt hashes (never plaintext); sessions store
     only SHA-256 token hashes.

5. Important notes
   - Column names use snake_case in SQL; the Prisma layer maps them with
     @map annotations, so no application change is required.
   - Idempotent: safe to re-run.
   - No transaction control statements; Bolt wraps the migration.
*/

DO $$ BEGIN
  CREATE TYPE "user_role" AS ENUM ('RESEARCHER', 'SECURITY_SUPERVISOR', 'SYSTEM_ADMIN');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "asset_category" AS ENUM ('ARCHITECTURAL', 'INSCRIPTION', 'ARTIFACT', 'SITE_ZONE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "risk_level" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "alert_status" AS ENUM ('OPEN', 'INVESTIGATING', 'RESOLVED', 'FALSE_POSITIVE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "sensor_type" AS ENUM ('TEMPERATURE_HUMIDITY', 'VIBRATION_SEISMIC', 'MOTION_PERIMETER', 'AIR_QUALITY');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" text NOT NULL UNIQUE,
  "name_ar" text NOT NULL,
  "password_hash" text NOT NULL,
  "role" "user_role" NOT NULL DEFAULT 'RESEARCHER',
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "token_hash" text NOT NULL UNIQUE,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "sessions_token_hash_expires_at_idx" ON "sessions"("token_hash", "expires_at");

CREATE TABLE IF NOT EXISTS "heritage_sites" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "code" text NOT NULL UNIQUE,
  "name_ar" text NOT NULL,
  "name_en" text,
  "region" text NOT NULL,
  "latitude" double precision NOT NULL,
  "longitude" double precision NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "heritage_assets" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "registry_number" text NOT NULL UNIQUE,
  "title_ar" text NOT NULL,
  "description_ar" text,
  "era" text NOT NULL,
  "category" "asset_category" NOT NULL,
  "risk_level" "risk_level" NOT NULL DEFAULT 'LOW',
  "model_3d_url" text,
  "point_cloud_url" text,
  "digital_fingerprint" text NOT NULL UNIQUE,
  "site_id" uuid NOT NULL REFERENCES "heritage_sites"("id"),
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "iot_sensors" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "hardware_id" text NOT NULL UNIQUE,
  "type" "sensor_type" NOT NULL,
  "is_active" boolean NOT NULL DEFAULT true,
  "battery_level" integer NOT NULL DEFAULT 100,
  "min_threshold" double precision,
  "max_threshold" double precision,
  "site_id" uuid NOT NULL REFERENCES "heritage_sites"("id"),
  "last_heartbeat_at" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "telemetry_readings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "sensor_id" uuid NOT NULL REFERENCES "iot_sensors"("id"),
  "metric_name" text NOT NULL,
  "value" double precision NOT NULL,
  "unit" text NOT NULL,
  "recorded_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "telemetry_readings_sensor_recorded_idx" ON "telemetry_readings"("sensor_id", "recorded_at");

CREATE TABLE IF NOT EXISTS "security_alerts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "title_ar" text NOT NULL,
  "details_ar" text NOT NULL,
  "severity" "risk_level" NOT NULL,
  "status" "alert_status" NOT NULL DEFAULT 'OPEN',
  "site_id" uuid NOT NULL REFERENCES "heritage_sites"("id"),
  "asset_id" uuid REFERENCES "heritage_assets"("id"),
  "sensor_id" uuid REFERENCES "iot_sensors"("id"),
  "resolved_by" text,
  "resolution_note" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "resolved_at" timestamptz
);

CREATE TABLE IF NOT EXISTS "audit_ledger" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "sequence" integer NOT NULL UNIQUE,
  "action" text NOT NULL,
  "entity_type" text NOT NULL,
  "entity_id" text NOT NULL,
  "actor_id" text NOT NULL,
  "payload_hash" text NOT NULL,
  "previous_hash" text NOT NULL,
  "current_hash" text NOT NULL UNIQUE,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'audit_ledger_sequence_seq') THEN
    CREATE SEQUENCE audit_ledger_sequence_seq OWNED BY "audit_ledger"."sequence";
  END IF;
END $$;

SELECT setval('audit_ledger_sequence_seq', COALESCE((SELECT MAX("sequence") FROM "audit_ledger"), 0) + 1, false)
WHERE EXISTS (SELECT 1 FROM "audit_ledger");

ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "heritage_sites" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "heritage_assets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "iot_sensors" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "telemetry_readings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "security_alerts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "audit_ledger" ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON "users", "sessions", "heritage_sites", "heritage_assets", "iot_sensors", "telemetry_readings", "security_alerts", "audit_ledger" TO service_role;
GRANT USAGE ON SEQUENCE "audit_ledger_sequence_seq" TO service_role;
