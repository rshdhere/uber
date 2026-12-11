#!/bin/sh
set -eu
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  umask 077
  draft=$(mktemp .env.XXXXXX)
  trap 'rm -f "$draft"' EXIT
  password=$(openssl rand -hex 32)
  secret=$(openssl rand -hex 32)
  sed -e "s/^POSTGRES_PASSWORD=$/POSTGRES_PASSWORD=$password/" \
      -e "s/^BETTER_AUTH_SECRET=$/BETTER_AUTH_SECRET=$secret/" .env.example > "$draft"
  # Publish the complete file without replacing credentials from a concurrent start.
  ln "$draft" .env || [ -f .env ]
  rm -f "$draft"
  trap - EXIT
fi

printf '%s\n' 'Environment ready. To start the stack, run: docker compose up -d'
