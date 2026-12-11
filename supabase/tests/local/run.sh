#!/usr/bin/env bash
# Levanta un Postgres temporal, aplica stubs + migraciones + seed y corre las pruebas de RLS.
# Requiere binarios de PostgreSQL 15+ (initdb, pg_ctl, psql).
set -eo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
PGBIN="${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
export PATH="$PGBIN:$PATH"
TMP="$(mktemp -d)"
PORT="${PGPORT_TEST:-54329}"
cleanup() { pg_ctl -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT

RUNAS=""
if [ "$(id -u)" = "0" ]; then
  chown -R postgres "$TMP" 2>/dev/null || true
  RUNAS="sudo -u postgres"
  command -v sudo >/dev/null || RUNAS="su postgres -c"
fi
run() { if [ -n "$RUNAS" ]; then $RUNAS "$@"; else "$@"; fi; }

run "$PGBIN/initdb" -D "$TMP/data" -U postgres -A trust >/dev/null
run "$PGBIN/pg_ctl" -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses=''" -l "$TMP/log" start >/dev/null
PSQL="psql -v ON_ERROR_STOP=1 -q -h $TMP -p $PORT -U postgres -d postgres"

$PSQL -f "$ROOT/supabase/tests/local/00_supabase_stubs.sql"
for f in "$ROOT"/supabase/migrations/*.sql; do
  echo "→ $(basename "$f")"
  $PSQL -f "$f"
done
echo "→ seed.sql"
$PSQL -f "$ROOT/supabase/seed.sql"
echo "→ pruebas RLS / RPC"
$PSQL -f "$ROOT/supabase/tests/local/10_rls_tests.sql" -o /dev/null 2>&1 | sed -E "s/^psql:[^ ]+ (NOTICE:  )?//"
echo "→ concurrencia: 3 repartidores pulsan Aceptar a la vez"
ORDER2=$($PSQL -At -c "select v from t_vars where k='order2'")
for d in d1 d2 d3; do
  ( $PSQL -At -c "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000$d',false); select pg_sleep(0.3); select 'GANO' from accept_order_as_driver('$ORDER2');" > "$TMP/$d.out" 2>&1 || true ) &
done
wait
WINS=$(grep -l GANO "$TMP"/d?.out | wc -l)
TAKEN=$(grep -l "DAM_ORDER_TAKEN" "$TMP"/d?.out | wc -l)
echo "   ganadores: $WINS · rechazados con 'ya fue tomado': $TAKEN"
[ "$WINS" = "1" ] && [ "$TAKEN" = "2" ] || { echo "✖ La asignación no fue atómica"; cat "$TMP"/d?.out; exit 1; }
echo "✔ Todo OK"
