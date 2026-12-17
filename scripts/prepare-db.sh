#!/usr/bin/env bash
set -euo pipefail
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/00000000000000_init_athar_schema/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261217010000_repair_and_field_surveys/migration.sql
