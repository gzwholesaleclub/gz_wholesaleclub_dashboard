#!/usr/bin/env bash

set -e  # stop on first error

echo "🔄 Resetting local Supabase database..."
supabase db reset

echo "👤 Seeding admin user..."
node ./supabase/scripts/seed-admin.js

echo "✅ Database reset & admin user seeded successfully"
