#!/usr/bin/env bash
#
# Local PostgreSQL helper for the Lab 10 e-commerce API.
#
# It works with MacPorts, Homebrew, Postgres.app or any PostgreSQL already on
# PATH. The first run initializes a private cluster in ~/.ecom-store-pg and
# creates the ecom_store database.
#
# Usage:
#   ./scripts/setup-postgres.sh [setup|start|stop|status|reset]
#
set -euo pipefail

ACTION="${1:-setup}"
PGPORT="${PGPORT:-5432}"
PGDATA="${PGDATA:-$HOME/.ecom-store-pg/data}"
PGLOG="${PGLOG:-$HOME/.ecom-store-pg/postgres.log}"
DB_NAME="${DB_NAME:-ecom_store}"
DB_USER="${DB_USER:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-postgres}"

find_pg_bin() {
  if command -v pg_config >/dev/null 2>&1; then
    local bindir
    bindir="$(pg_config --bindir 2>/dev/null || true)"
    if [ -n "$bindir" ] && [ -x "$bindir/pg_ctl" ] && [ -x "$bindir/initdb" ]; then
      printf '%s\n' "$bindir"
      return 0
    fi
  fi

  for dir in \
    "/opt/local/lib/postgresql18/bin" \
    "/opt/local/lib/postgresql17/bin" \
    "/opt/local/lib/postgresql16/bin" \
    "/opt/homebrew/opt/postgresql@18/bin" \
    "/opt/homebrew/opt/postgresql@17/bin" \
    "/opt/homebrew/opt/postgresql@16/bin" \
    "/opt/homebrew/bin" \
    "/usr/local/opt/postgresql@18/bin" \
    "/usr/local/opt/postgresql@17/bin" \
    "/usr/local/opt/postgresql@16/bin" \
    "/usr/local/bin" \
    "/Applications/Postgres.app/Contents/Versions/latest/bin"; do
    if [ -x "$dir/pg_ctl" ] && [ -x "$dir/initdb" ] && [ -x "$dir/psql" ]; then
      printf '%s\n' "$dir"
      return 0
    fi
  done

  if command -v pg_ctl >/dev/null 2>&1; then
    dirname "$(command -v pg_ctl)"
    return 0
  fi

  return 1
}

if ! BIN_DIR="$(find_pg_bin)"; then
  cat >&2 <<'EOF'
Could not find PostgreSQL tools (initdb, pg_ctl, psql).

Install PostgreSQL first, for example:
  sudo port install postgresql18 postgresql18-server
or
  brew install postgresql@18

Then run this script again.
EOF
  exit 1
fi

PG_CTL="$BIN_DIR/pg_ctl"
INITDB="$BIN_DIR/initdb"
PSQL="$BIN_DIR/psql"
PG_ISREADY="$BIN_DIR/pg_isready"

server_running() {
  "$PG_ISREADY" -h 127.0.0.1 -p "$PGPORT" -U "$DB_USER" -q >/dev/null 2>&1
}

cluster_initialized() {
  [ -s "$PGDATA/PG_VERSION" ]
}

ensure_cluster() {
  if ! cluster_initialized; then
    echo "Initializing PostgreSQL data directory at $PGDATA ..."
    mkdir -p "$PGDATA"
    "$INITDB" -D "$PGDATA" -U "$DB_USER" --auth=trust --encoding=UTF8
  fi
}

start_cluster() {
  if server_running; then
    echo "PostgreSQL is already accepting connections on 127.0.0.1:$PGPORT."
    return 0
  fi

  ensure_cluster
  mkdir -p "$(dirname "$PGLOG")"
  echo "Starting PostgreSQL on port $PGPORT ..."
  "$PG_CTL" -D "$PGDATA" -l "$PGLOG" -o "-p $PGPORT" -w start
}

psql_admin() {
  "$PSQL" -h 127.0.0.1 -p "$PGPORT" -U "$DB_USER" -d postgres "$@"
}

psql_app() {
  "$PSQL" -h 127.0.0.1 -p "$PGPORT" -U "$DB_USER" -d "$DB_NAME" "$@"
}

setup_database() {
  start_cluster

  echo "Setting the $DB_USER password ..."
  psql_admin -v ON_ERROR_STOP=1 -q \
    -c "ALTER USER \"$DB_USER\" WITH PASSWORD '$DB_PASSWORD';"

  if psql_admin -Atqc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -qx 1; then
    echo "Database \"$DB_NAME\" already exists."
  else
    echo "Creating database \"$DB_NAME\" ..."
    psql_admin -v ON_ERROR_STOP=1 -q -c "CREATE DATABASE \"$DB_NAME\";"
  fi

  cat <<EOF

PostgreSQL is ready for Lab 10.

  Host:     localhost
  Port:     $PGPORT
  Database: $DB_NAME
  User:     $DB_USER
  Password: $DB_PASSWORD

pgAdmin:
  1. Register a server with the values above.
  2. Open Databases -> $DB_NAME -> Schemas -> public -> Tables.
  3. Start the API (npm run start:dev); TypeORM creates the tables and the
     seed service fills products, reviews, a demo user and a demo order.

API:
  npm install
  npm run start:dev
  http://localhost:3000/api/products

EOF
}

case "$ACTION" in
  setup)
    setup_database
    ;;
  start)
    start_cluster
    ;;
  stop)
    if cluster_initialized; then
      "$PG_CTL" -D "$PGDATA" -m fast -w stop
    else
      echo "No local cluster found at $PGDATA."
    fi
    ;;
  status)
    if server_running; then
      echo "PostgreSQL is accepting connections on 127.0.0.1:$PGPORT."
    else
      echo "PostgreSQL is not accepting connections on 127.0.0.1:$PGPORT."
    fi
    if cluster_initialized; then
      "$PG_CTL" -D "$PGDATA" status || true
    fi
    ;;
  reset)
    if ! server_running; then
      echo "PostgreSQL is not running. Start it with: npm run db:start" >&2
      exit 1
    fi
    echo "Dropping and recreating the public schema in \"$DB_NAME\" ..."
    psql_app -v ON_ERROR_STOP=1 -q <<'SQL'
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO public;
SQL
    echo "Schema reset. Restart the API and the seed service will refill the sample data."
    ;;
  *)
    echo "Unknown action: $ACTION" >&2
    echo "Usage: $0 [setup|start|stop|status|reset]" >&2
    exit 1
    ;;
esac
