#!/usr/bin/env bash
# Applies all-in-one.sql twice to a fresh local database, then runs verify.sql and rls.sql.
# Uses the usual PG* variables. Refuses anything but a local server.
set -euo pipefail
case "${PGHOST:-/var/run/postgresql}" in /*|localhost|127.0.0.1) ;; *) echo "Local Postgres only"; exit 1;; esac
cd "$(dirname "$0")/.."; db=bytesized_test
psql -qX -d postgres -c "drop database if exists $db" -c "create database $db"
run() { psql -qX -v ON_ERROR_STOP=1 -d "$db" "$@"; }
run -f tests/stub.sql; run -f all-in-one.sql; run -f all-in-one.sql
run -P pager=off -f verify.sql
run -At -f tests/rls.sql 2>&1 | grep -E 'ok  |FAILED|ERROR'
[ "${PIPESTATUS[0]}" = 0 ]
bad=$(run -At -c "$(cat verify.sql)" | grep -c '|f$' || true); [ "$bad" = 0 ] || { echo "$bad verify checks failed"; exit 1; }
echo "database tests passed"
