set -eu
tmp=$(mktemp -d)
trap 'if [ -n "${pid:-}" ]; then kill "$pid" || true; fi; rm -rf "$tmp"' EXIT
npm install --prefix "$tmp" --no-audit --no-fund @electric-sql/pglite@0.6.3
node_modules/.bin/drizzle-kit generate --out="$tmp/schema" --schema=./lib/db/schema.ts --dialect=postgresql
cp "$tmp"/schema/*.sql "$tmp/schema.sql"
cp qa/transport.cjs "$tmp/"
export NEON_AUTH_BASE_URL=https://auth.invalid DATABASE_URL=postgresql://local:fake@db.invalid/test
export NEON_AUTH_COOKIE_SECRET=$(openssl rand -hex 32)
node -r "$tmp/transport.cjs" node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3333 &
pid=$!
sleep 2
kill -0 "$pid"
python qa/journey.py
