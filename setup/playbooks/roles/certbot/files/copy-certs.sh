#!/bin/bash
# Certbot deploy hook — certificates stay in /etc/letsencrypt (live/ + archive/).
# nginx mounts that tree read-only; no copy to /opt/certs.
# After renew, reload the shared web container so nginx re-reads PEMs.
set -e

echo "certbot deploy: LE certs updated under /etc/letsencrypt/live/"

reload_nginx() {
  if command -v docker >/dev/null 2>&1; then
    # Compose project lives in ~/text-tools on the server; try common names
    for name in text-tools-web-1 text-tools_web_1; do
      if docker ps -q -f "name=${name}" | grep -q .; then
        docker exec "$name" nginx -s reload && echo "reloaded $name" && return 0
      fi
    done
    # Fallback: any container with nginx conf from this stack
    cid=$(docker ps -q --filter ancestor=nginx:alpine | head -1 || true)
    if [ -n "$cid" ]; then
      docker exec "$cid" nginx -s reload && echo "reloaded $cid" && return 0
    fi
  fi
  echo "warn: could not reload nginx container (start/recreate web later)" >&2
  return 0
}

reload_nginx
