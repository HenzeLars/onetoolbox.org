# OneToolbox — free browser text tools

**Live site:** [https://onetoolbox.org](https://onetoolbox.org)

Small, fast utilities for everyday text work. Everything runs **in the browser** — no accounts, no uploads, no tracking. Dark mode, multi-language UI, and a static deploy you can host almost anywhere.

---

## What it is

A static site of client-side tools aimed at writers, students, and anyone who needs quick text stats or formatting without pasting into a random SaaS box.

| Tool | Page | What it does |
|------|------|----------------|
| **Word Counter** | `tools/word-counter.html` | Words, characters (with/without spaces), sentences, paragraphs, reading time |
| **Case Converter** | `tools/case-converter.html` | UPPERCASE, lowercase, Title Case, Sentence case, alternating, inverted, … |
| **Text Reverser** | `tools/text-reverse.html` | Reverse by character or by word |
| **Lorem Ipsum** | `tools/lorem-ipsum.html` | Placeholder paragraphs / sentences / words |
| **Password Generator** | `tools/password-generator.html` | Strong local passwords (Web Crypto) |
| **UUID Generator** | `tools/uuid-generator.html` | Bulk UUID v4 (optional uppercase / no hyphens) |
| **QR Code Generator** | `tools/qr-code-generator.html` | URLs/Wi‑Fi/text → PNG/SVG (vendored qrcode-generator, fully client-side) |
| **Base64** | `tools/base64.html` | Encode / decode UTF-8, optional URL-safe alphabet |
| **URL Encode** | `tools/url-encode.html` | `encodeURIComponent` or `encodeURI` + decode |
| **JSON ↔ YAML** | `tools/json-yaml.html` | JSON/YAML convert (js-yaml) |
| **BMI Calculator** | `tools/bmi-calculator.html` | BMI metric/imperial + disclaimer |
| **Ideal Weight** | `tools/ideal-weight.html` | Devine/Hamwi/Robinson + disclaimer |
| **BMR & TDEE** | `tools/bmr-tdee.html` | Mifflin–St Jeor + activity |
| **Water Intake** | `tools/water-intake.html` | Rule-of-thumb water estimate |
| **Pace Calculator** | `tools/pace-calculator.html` | Race pace & splits |
| **Fantasy Name Generator** | `tools/fantasy-name-generator.html` | Elf/orc/dwarf/dragon names |
| **Dice Roller** | `tools/dice-roller.html` | NdM±K rolls e.g. 2d6+3, 1d20 |
| **Random Number Generator** | `tools/random-number.html` | Min/max, count, unique |
| **Coin Flip & Decisions** | `tools/coin-flip.html` | Coin, yes/no, 8-ball style |
| **Random Hex** | `tools/random-hex.html` | CSPRNG hex/Base64 tokens (openssl rand -hex style) |
| **Hash Generator** | `tools/hash-generator.html` | SHA-1 / 256 / 384 / 512 via Web Crypto |
| **JSON Formatter** | `tools/json-formatter.html` | Format, minify, validate |
| **Line Tools** | `tools/line-tools.html` | Sort, unique, trim, slugify |
| **Text Diff** | `tools/text-diff.html` | Line-oriented A/B compare |
| **K8s YAML Cleaner** | `tools/k8s-yaml-cleaner.html` | Sanitize kubectl -o yaml (client-side js-yaml) |
| **Unix Timestamp** | `tools/unix-timestamp.html` | Epoch ↔ UTC/local datetime |
| **Date Difference** | `tools/date-difference.html` | Days between dates; ± days |
| **Age Calculator** | `tools/age-calculator.html` | Age in years, months, days |

Further ideas and a prioritised backlog live in [`ROADMAP.md`](./ROADMAP.md).

Legal pages: `/privacy`, `/imprint`. Public URLs are **clean** (no `.html`); files on disk stay `*.html`. Catalog: `tools/manifest.json`.

---

## Why it's set up this way

- **Privacy by design** — processing stays on the device; no backend for the tools themselves  
- **Performance** — PageSpeed-style scores on the live domain have been in the high 90s–100 range for performance (static HTML/CSS/JS + nginx)  
- **Branding** — OneToolBox wordmark (DE-inspired black / red / gold accents) on the landing page  
- **Catalog** — `manifest.json` tools + `categories.json` section order; labels from `common.json`  
- **i18n** — UI strings in JSON under `tools/locales/`  
- **PWA-friendly** — tool `manifest.json` for the catalog; installable later if you expand it  
- **Ops** — Docker + nginx in `tools/`, Ansible under `setup/`
- **Multi-site** — the same nginx also serves **[mini-racer.org](https://mini-racer.org)** (`server_name` + volume `~/mini-racer`; game repo deploy is separate)
- **Roadmap** — [`ROADMAP.md`](./ROADMAP.md) (backlog, privacy wording, priorities)

### Languages

Configured in `tools/locales/languages.json`:

🇬🇧 English · 🇩🇪 Deutsch · 🇫🇷 Français · 🇪🇸 Español · 🇬🇷 Ελληνικά · 🇨🇳 中文  

Per-locale files (e.g. `common.json`, `wordcounter.json`, `caseconverter.json`, `textreverse.json`, `contact.json`) live under each language code.

---

## Repository layout

```
onetoolbox.org/
├── README.md                 ← you are here
├── ROADMAP.md                ← backlog, priorities, privacy wording
├── LICENSE                   ← MIT
├── setup/                    ← Ansible deploy
│   ├── inventory/            ← *.example skeletons (real files gitignored)
│   └── playbooks/
└── tools/                    ← website document root
    ├── index.html
    ├── css/chrome.css        ← shared layout / brand / theme
    ├── js/chrome.js          ← theme, i18n boot, footer
    ├── favicon.svg
    ├── *-generator.html / word-counter.html / …
    ├── imprint.html / privacy.html
    ├── manifest.json / categories.json
    ├── docker-compose.yml / nginx/
    ├── locales/{en,de,fr,es,el,zh}/
    └── descriptions/en/
```

---

## Run locally

**Simplest:** open files under `tools/` in a browser, or serve the folder:

```bash
cd tools
python3 -m http.server 8080
# → http://localhost:8080
```

**Docker (production-shaped, needs certs + `DEPLOY_HOME` in `.env` on the host):**

```bash
cd tools
docker compose up
```

---

## Language URLs (SEO)

English unprefixed; `/de/…`, `/fr/…`, `/es/…`, `/el/…`, `/zh/…` for other locales. See `js/chrome.js` + nginx language `location` blocks. Sitemap includes all variants.

**Docroot hygiene:** production nginx returns **404** for `.env`, `docker-compose.yml`, `/nginx/*`, `/descriptions/*`, dotfiles, and common secret/config extensions (`yml`/`yaml`/`md`/…). Prefer moving secrets outside the image mount long-term; deny rules are the immediate guard.

### Umami analytics (`visitors.onetoolbox.org`)

**Anonymous statistics only.** Umami counts pages, referrers, countries, and devices — it stores **no personal data** and no visitor IPs: nginx overwrites `X-Real-IP` / `X-Forwarded-For` with `0.0.0.0` for the tracker and the events endpoint, so no IP ever reaches the database.

- Stack: `umami` + `umami-db` in `tools/docker-compose.yml` (no host port; nginx reverse proxy only).
- **Dashboard:** `https://visitors.onetoolbox.org/` — protected by the Umami app login (no nginx Basic Auth, no htpasswd file in this repo).
  - Default app user is often `admin` / `umami` — change immediately in the UI; store the new password in your password manager.
  - If you ever re-enable Basic Auth, generate the password file **on the server** (see the commented task in `setup/playbooks/deploy.yaml`); it is gitignored and never committed.
- **Secrets on server:** `tools/.env` from `.env.example` (`UMAMI_DB_PASSWORD`, `UMAMI_APP_SECRET`). Rsync **excludes** `.env`.
- **Not** in `sitemap.xml`; not advertised in nav/sitemap.
- **Tracking:** set website UUID in `tools/js/umami-site.js` (`OTB_UMAMI_WEBSITE_ID`). Empty = no tracker script loaded.
- **Domains on that OTB site:** `data-domains` = `onetoolbox.org,www.onetoolbox.org` (www + apex = same site).
- **Mini-Racer:** separate Umami *website* (own UUID) with domains `mini-racer.org,www.mini-racer.org` — same Umami server, second website entry in the UI.

**If Cloudflare shows 502 on `visitors.onetoolbox.org`:** nginx must strip `Authorization` before proxying to Umami (fixed in `nginx.conf`). Redeploy, then on the server:

```bash
cd ~/text-tools
docker compose ps
docker compose logs --tail=80 umami
docker compose logs --tail=40 web
```

Umami speaks **HTTP on port 3000 inside Docker only** — browsers always use **HTTPS** via nginx/Cloudflare. There is no separate public non-SSL dashboard URL.

---

## Deploy

**Origin firewall (UFW):** role `setup/playbooks/roles/firewall` allows **SSH (22) from anywhere**, and **80/443 only from [Cloudflare IP ranges](https://www.cloudflare.com/ips/)**. Refresh `cloudflare_ipv4` / `cloudflare_ipv6` in `roles/firewall/defaults/main.yaml` when CF publishes updates. Do not restrict SSH to Cloudflare unless you have another admin path.

**Inventory (skeletons, real files gitignored):**

```bash
cp setup/inventory/hosts.yaml.example setup/inventory/hosts.yaml
cp setup/inventory/group_vars/all.yaml.example setup/inventory/group_vars/all.yaml
# then edit both with your host/user and Cloudflare token
```

Production target in inventory is the host group **webservers** (domain **onetoolbox.org**). Playbook `setup/playbooks/deploy.yaml` sets up Docker on the server (roles such as hardening/certbot are present but can be commented).

Site files are synced with **rsync** (`ansible.posix.synchronize`) — only changed files under `tools/` are transferred. Needs `rsync` on Mac and Ubuntu, plus Galaxy collections:

```bash
ansible-galaxy collection install -r setup/requirements.yml
ansible-playbook -i setup/inventory/hosts.yaml setup/playbooks/deploy.yaml
```

---

## Roadmap

See **[`ROADMAP.md`](./ROADMAP.md)** for the prioritised backlog, checkboxes, and **exact privacy wording** (tools vs hosting vs contact form).

---

## Design notes

- **Stack:** plain HTML, CSS (custom properties, light/dark), vanilla JS — no heavy SPA framework  
- **Theme / language:** preferences intended to stick across pages (localStorage-style)  
- **SEO:** short on-page descriptions + markdown under `tools/descriptions/`  
- **Server:** nginx static files; optional HTTPS via host-mounted certs  

---

## Contributing

Ideas that fit well:

- New tools that stay 100% client-side  
- Locale fixes or new languages (mirror `en/` JSON keys, register in `languages.json` + `manifest.json`)  
- A11y, copy, and performance polish  
- Small, reviewable PRs  
- Items from `ROADMAP.md` marked done with a short note

Avoid shipping analytics, trackers, or server-side processing of user tool input unless that's an explicit product change (and then update Privacy + `ROADMAP.md`).

---

## License & contact

MIT — see [`LICENSE`](./LICENSE). Privacy and imprint are on the live site and as static pages under `tools/`.

---

*OneToolbox — private text utilities, no cloud required for the tools themselves.*