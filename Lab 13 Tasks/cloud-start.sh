#!/bin/sh
set -eu
if [ -n "${DATABASE_URL:-}" ]; then
  exec node dist/main.js
fi
# Lab-only database. Unix sockets stay inside a private directory.
export DB_HOST=/tmp/lab13 DB_NAME=postgres DB_USER=node
export PGDATA="$DB_HOST/data"
umask 077
mkdir -p "$DB_HOST"
if [ ! -s "$PGDATA/PG_VERSION" ]; then
  initdb -D "$PGDATA" --auth-local=trust --auth-host=reject --encoding=UTF8 --locale=C
fi
pg_ctl -D "$PGDATA" -o "-k $DB_HOST -h '' -c shared_buffers=16MB -c max_connections=20 -c jit=off" -w start
node dist/main.js &
api=$!
trap 'kill -TERM "$api" 2>/dev/null || true' TERM INT
trap 'pg_ctl -D "$PGDATA" -m fast -w stop' EXIT
wait "$api"
