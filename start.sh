#!/bin/sh
# Container start: apply database migrations, then run the web server.
#
# After a reboot Docker starts all containers at once and ignores depends_on, so
# the database may not be up yet. Wait for it here instead of crashing: every
# crash makes Docker's restart delay longer.
trap 'exit 0' TERM INT
export PATH="/data/node_modules/.bin:$PATH"

tries=0
until prisma migrate deploy --schema=/data/packages/prisma/schema.prisma; do
  tries=$((tries + 1))
  [ "$tries" -ge 60 ] && exit 1
  echo "Could not apply migrations, the database may still be starting. Retrying ($tries of 60)"
  sleep 1
done

cd /data/apps/web && exec next start
