#!/usr/bin/env bash
# Installerar eller uppdaterar Vidare på en Ubuntu-server (22.04 eller 24.04).
# Kör från mappen med koden:  sudo bash deploy/installera.sh
# Skriptet kan köras igen: befintliga inställningar och ärenden behålls.
set -euo pipefail

APP=/opt/vidare
DATA=/var/lib/vidare
ETC=/etc/vidare
ENVF=$ETC/vidare.env
BACKUP=/var/backups/vidare
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [ "$(id -u)" -ne 0 ]; then echo "Kör skriptet med sudo: sudo bash deploy/installera.sh"; exit 1; fi
if [ ! -f "$SRC/server.js" ]; then echo "Hittar inte server.js i $SRC"; exit 1; fi

say() { printf '\n\033[1m%s\033[0m\n' "$*"; }

# ---------- Inställningar ----------
mkdir -p "$ETC"; chmod 700 "$ETC"
get() { [ -f "$ENVF" ] && grep -E "^$1=" "$ENVF" | head -1 | cut -d= -f2- || true; }
ask() { # ask VAR "Fråga" [default]
  local cur; cur="$(get "$1")"; local def="${cur:-${3:-}}"; local ans
  if [ -n "$def" ]; then read -r -p "$2 [$def]: " ans; else read -r -p "$2: " ans; fi
  printf -v "$1" '%s' "${ans:-$def}"
}

say "Inställningar (tryck Enter för att behålla värdet inom hakparentes)"
ask DOMAIN "Adress till sidan, utan https:// (t.ex. mittnamn.duckdns.org)"
[ -n "$DOMAIN" ] || { echo "En adress behövs."; exit 1; }
ADMIN_PASSWORD="$(get ADMIN_PASSWORD)"
if [ -z "$ADMIN_PASSWORD" ]; then
  read -r -s -p "Lösenord till baksidan (minst 12 tecken, lämna tomt för att skapa ett): " ADMIN_PASSWORD; echo
  if [ -z "$ADMIN_PASSWORD" ]; then ADMIN_PASSWORD="$(head -c 18 /dev/urandom | base64 | tr -d '/+=' | cut -c1-20)"; NEWPW=1; fi
  [ ${#ADMIN_PASSWORD} -ge 12 ] || { echo "Lösenordet är för kort."; exit 1; }
  [[ "$ADMIN_PASSWORD" =~ ^[A-Za-z0-9._@#%+=:,!?-]+$ ]] || { echo "Använd bara bokstäver a–z, siffror och tecknen . _ @ # % + = : , ! ? -"; exit 1; }
fi
echo "E-post (Brevo). Lämna tomt för att köra utan e-post."
ask BREVO_API_KEY "Brevo API-nyckel"
ask MAIL_FROM "Avsändaradress (verifierad i Brevo)"
ask NOTIFY_TO "Din adress för aviseringar om nya ansökningar"
echo "Betalning (Stripe). Lämna tomt för att fakturera i stället."
ask STRIPE_SECRET_KEY "Stripe hemlig nyckel (börjar med sk_live_ eller sk_test_)"
ask STRIPE_WEBHOOK_SECRET "Stripe webhook-hemlighet (börjar med whsec_)"

umask 077
cat > "$ENVF" <<EOF
PORT=3000
HOST=127.0.0.1
DATA_DIR=$DATA
TRUST_PROXY=1
SITE_URL=https://$DOMAIN
DOMAIN=$DOMAIN
ADMIN_PASSWORD=$ADMIN_PASSWORD
BREVO_API_KEY=$BREVO_API_KEY
MAIL_FROM=$MAIL_FROM
MAIL_FROM_NAME=Vidare
NOTIFY_TO=$NOTIFY_TO
STRIPE_SECRET_KEY=$STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET=$STRIPE_WEBHOOK_SECRET
EOF
chmod 600 "$ENVF"
umask 022

# ---------- Program ----------
say "Installerar Node.js och Caddy"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q curl ca-certificates gnupg rsync debian-keyring debian-archive-keyring apt-transport-https
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y -q nodejs
fi
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -q && apt-get install -y -q caddy
fi

# ---------- Kod och data ----------
say "Kopierar Vidare till $APP"
id vidare >/dev/null 2>&1 || useradd --system --home "$DATA" --shell /usr/sbin/nologin vidare
mkdir -p "$APP" "$DATA" "$BACKUP"
copy_app() { rsync -a --delete --include '/server.js' --include '/package.json' --include '/public/***' --exclude '*' "$SRC/" "$APP/"; }
copy_app
chown -R root:root "$APP"
chown -R vidare:vidare "$DATA"; chmod 700 "$DATA"
chmod 700 "$BACKUP"

# ---------- Tjänst ----------
cat > /etc/systemd/system/vidare.service <<EOF
[Unit]
Description=Vidare
After=network-online.target
Wants=network-online.target

[Service]
User=vidare
Group=vidare
EnvironmentFile=$ENVF
ExecStart=/usr/bin/node $APP/server.js
Restart=always
RestartSec=3
UMask=0077
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=$DATA

[Install]
WantedBy=multi-user.target
EOF

mkdir -p /etc/caddy
cat > /etc/caddy/Caddyfile <<EOF
$DOMAIN {
	encode gzip
	header Strict-Transport-Security "max-age=31536000"
	reverse_proxy 127.0.0.1:3000
}
EOF

# ---------- Säkerhetskopior och uppdatering ----------
cat > /usr/local/bin/vidare-backup <<EOF
#!/bin/sh
# Daglig kopia av ärenden och dokument. Sparas i 30 dagar.
set -e
umask 077
tar -czf $BACKUP/vidare-\$(date +%F).tar.gz -C /var/lib vidare
find $BACKUP -name 'vidare-*.tar.gz' -mtime +30 -delete
EOF
chmod 700 /usr/local/bin/vidare-backup
cat > /etc/systemd/system/vidare-backup.service <<EOF
[Unit]
Description=Säkerhetskopia av Vidare
[Service]
Type=oneshot
ExecStart=/usr/local/bin/vidare-backup
EOF
cat > /etc/systemd/system/vidare-backup.timer <<EOF
[Unit]
Description=Daglig säkerhetskopia av Vidare
[Timer]
OnCalendar=*-*-* 03:30
Persistent=true
[Install]
WantedBy=timers.target
EOF
cat > /usr/local/bin/vidare-uppdatera <<EOF
#!/bin/sh
# Hämtar senaste koden och startar om. Ärenden och inställningar behålls.
set -e
sudo -u "$(stat -c %U "$SRC")" git -C "$SRC" pull --ff-only
rsync -a --delete --include '/server.js' --include '/package.json' --include '/public/***' --exclude '*' "$SRC/" "$APP/"
systemctl restart vidare
echo "Vidare är uppdaterad."
EOF
chmod 755 /usr/local/bin/vidare-uppdatera

# ---------- Brandvägg (Oracles Ubuntu-avbilder blockerar 80/443 som standard) ----------
if command -v iptables >/dev/null && ! iptables -C INPUT -p tcp -m multiport --dports 80,443 -m conntrack --ctstate NEW -j ACCEPT 2>/dev/null; then
  iptables -I INPUT -p tcp -m multiport --dports 80,443 -m conntrack --ctstate NEW -j ACCEPT
  command -v netfilter-persistent >/dev/null && netfilter-persistent save || true
fi

# ---------- Start ----------
say "Startar"
systemctl daemon-reload
systemctl enable --now vidare vidare-backup.timer
systemctl restart vidare
systemctl reload caddy || systemctl restart caddy
sleep 2
if curl -fsS -o /dev/null http://127.0.0.1:3000/; then echo "Vidare svarar lokalt."; else echo "Vidare svarar inte. Se: journalctl -u vidare -n 50"; fi

say "Klart"
echo "Sidan:     https://$DOMAIN"
echo "Baksidan:  https://$DOMAIN/admin/"
if [ "${NEWPW:-}" = 1 ]; then echo "Lösenord till baksidan (spara det nu, det visas inte igen): $ADMIN_PASSWORD"; fi
[ -n "$STRIPE_SECRET_KEY" ] && echo "Stripe webhook-adress: https://$DOMAIN/api/stripe/webhook"
echo "HTTPS-certifikatet hämtas automatiskt första gången sidan besöks. Det kan ta en minut."
echo "Ändra inställningar: sudo bash deploy/installera.sh igen.  Uppdatera koden: sudo vidare-uppdatera"
