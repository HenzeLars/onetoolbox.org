# OneToolBox — Roadmap & backlog

Living checklist. Prefer finishing items fully (tool page + **6 locales** + manifest + sitemap + about + privacy-safe behaviour) over half-shipping many.

**Product:** [onetoolbox.org](https://onetoolbox.org) — private, mostly client-side browser tools.  
**Last aligned with repo:** 2026-08-21 (~28 tools live).

---

## Privacy promise — precise wording (no lying)

### What is true for **every** tool page today

- Tool logic runs **in the browser** (JavaScript on the user’s device).
- Tool **inputs** (text, passwords, YAML, numbers, …) are **not uploaded to OneToolBox** for processing. There is no app backend that receives paste content.
- No accounts, no “save my document to our cloud.”

### What is **not** “nothing ever leaves the device”

| Channel | Leaves the device? | Notes |
|--------|---------------------|--------|
| Loading HTML/CSS/JS/locales | Yes | Normal HTTPS via host + **Cloudflare** (IP, URL, UA, etc.). |
| **Umami** (optional stats) | Yes, minimal | Aggregate page views; collect path anonymises IP at nginx (`0.0.0.0`). **Do not advertise dashboard URL in public privacy copy.** |
| **Contact form** (imprint) | Yes | Via **Web3Forms**. |
| Third-party CDNs for tools | No (current policy) | Prefer **vendored** libs (e.g. `js-yaml`). |

**Safe public line:**  
*Tools run entirely in your browser. Tool inputs are not uploaded to us. Hosting/CDN sees normal web requests. Optional anonymous statistics may record approximate page views. The contact form is handled by our form provider.*

### Per-tool processing (all client-side)

| Area | Tools (slugs) |
|------|----------------|
| **text** | `word-counter`, `case-converter`, `text-reverse` |
| **generators** | `lorem-ipsum`, `password-generator`, `uuid-generator`, `qr-code-generator`, … |
| **devtools** | `base64`, `url-encode`, `hash-generator`, `json-formatter`, `line-tools`, `text-diff`, `k8s-yaml-cleaner`, `random-hex`, `json-yaml` |
| **calculators** | `unix-timestamp`, `date-difference`, `age-calculator`, `bmi-calculator`, `ideal-weight`, `bmr-tdee`, `water-intake`, `pace-calculator` |
| **games** | `fantasy-name-generator`, `dice-roller`, `random-number`, `coin-flip` |

Health calculators: **disclaimer required** in UI + about (every language).

---

## Live inventory (do not redo)

### Product / UX

- [x] OneToolBox brand (DE black/red/gold), categories, sticky header, theme toggle
- [x] Shared `tools/css/chrome.css` + `tools/js/chrome.js` + `OTB_PAGE` boot
- [x] Clean URLs, language prefixes `/de/…`, pushState i18n, hreflang/canonical
- [x] Multilingual sitemap + robots.txt (no analytics URL in robots)
- [x] About blocks + meta descriptions; FAQs on Password / K8s / Base64
- [x] **Related tools** on **all** tool pages (not only flagships); heading via `relatedTools`; link labels follow language from `manifest.json` titles (`fillRelatedTools` in `chrome.js`)
- [x] OG/Twitter + `og-image.png` + JSON-LD
- [x] Text diff: readable line gutter (dynamic `ch` width) + **compact diff** (2 lines context)
- [x] Password generator: per-symbol picker, multi-row copy, max 100
- [x] Local preview: `local/` Docker HTTP
- [x] Games pack: fantasy names (+ gender lean), dice notation help, RNG, coin/yes-no/8-ball
- [x] Locale cleanup pass: FR/ES/EL (and crumbs) — less leftover English in About/errors/UI

### Ops / security

- [x] Ansible deploy + **rsync** (`synchronize`), `.env` excluded from sync
- [x] UFW: SSH open; 80/443 Cloudflare IPs only
- [x] nginx: unknown Host → 444; only `onetoolbox.org` / `www`
- [x] nginx: **deny** `.env`, compose, `/nginx/`, `/descriptions/`, dotfiles, `yml`/`md`/…
- [x] Legacy `?lang=` → **301** to path prefix (plus older JS mapping)
- [x] `www` → apex (Cloudflare) recommended / in use
- [x] Umami on **`visitors.onetoolbox.org`** (no BASE_PATH hell); tracker via `umami-site.js`
- [x] Privacy copy: anonymous stats **without** naming host/stack URLs

### Categories (`categories.json`)

| id | Role |
|----|------|
| `generators` | Create content / secrets / IDs |
| `devtools` | Encode, format, clean, compare (dev/ops) |
| `calculators` | Numbers, dates, health, pace |
| `text` | Transform / analyse existing text |
| `games` | Fun generators: names, dice, coin, RNG |

---

## Now — polish (small, high leverage)

### i18n & copy

- [ ] Audit **all** visible strings (Clear, Copy, empty states, errors) — no hard-coded English left
- [ ] One consistent privacy one-liner on landing (safe public line above)
- [ ] Spot-check DE/EN Privacy + Imprint after stack changes

### UX

- [ ] Replace remaining `alert()` with toast (password pattern)
- [ ] Focus/keyboard styles on header + primary actions
- [ ] Mobile pass: password symbol grid, header wrap, long diffs
- [ ] Diff: optional “ignore all whitespace” / case-insensitive (if users ask)

### Trust / legal

- [ ] License note (e.g. MIT for site code) in README or footer
- [ ] Meta descriptions: keep imprint/privacy covered (done once — re-verify after big HTML refactors)

### Ops

- [ ] nginx security headers when comfortable (CSP baseline, `Referrer-Policy`, `X-Content-Type-Options`)
- [ ] Long-term: secrets/compose **outside** web docroot mount (denies are the guardrail today)
- [ ] Document Umami: rotate app password; CF purge after `umami-site.js` changes
- [ ] Optional: cert SAN checklist includes `visitors.onetoolbox.org`

### SEO / growth

- [ ] FAQ / deeper about on more top tools (Hash, JSON, Unix, K8s already partial)
- [ ] Backlinks & distribution (GitHub, communities) — not code
- [ ] Search Console: monitor legacy URL drains after `?lang=` 301s
- [x] Related-tools block on **all** tool pages + i18n link labels from manifest

---

## Next tools — strong candidates (client-side first)

Ship few, finish fully. Suggested category in backticks.

### Everyday calculators (high search, low drama)

- [ ] **Percentage calculator** — % of, is what %, change ±% → `calculators`
- [ ] **Dreisatz / rule of three** — 10 kg = €3 → 7 kg = ? (DE SEO gold) → `calculators`
- [ ] **VAT / MwSt** — net ↔ gross; presets 19% / 7% + custom → `calculators`
- [ ] **Tip calculator** — bill, %, split n ways → `calculators`
- [ ] **Unit converter** — length, mass, °C/°F/K, volume, speed, **data (KiB vs KB)** → `calculators`
- [ ] **px ↔ rem** (+ optional em) with base font size → `calculators` or `devtools`

### Geometry / school

- [ ] **Right-triangle / Pythagoras** — leave one of a,b,c empty → `calculators`
- [ ] **Triangle solver** (general SSS/SAS/…) — phase 2 after right-triangle → `calculators`
- [ ] **Circle / sphere** — r, d, C, A / V → `calculators`
- [ ] **Aspect ratio** — 1920×1080 → 16:9; scale box → `calculators`

### Time

- [ ] **Timezone converter** — list/search zones via `Intl` (no map) → `calculators`
- [ ] **World clock board** — 3–6 cities, localStorage → `calculators`
- [ ] **Meeting planner** — overlap table Berlin/NYC/Tokyo → `calculators`
- [ ] **Business days** between dates (holiday packs later) → `calculators`
- [ ] **Cron explainer** — next N runs + human text (TZ note) → `devtools`

### Color & a11y

- [ ] **HEX ↔ RGB ↔ HSL** + copy CSS → `devtools` or `generators`
- [ ] **Contrast checker** — WCAG AA/AAA two colours → `devtools`
- [ ] **Color palette** — from one hex (tints/shades) → `generators`

### DevTools (pairs with what you already have)

- [ ] **Regex tester** — pattern + flags + highlights + replace preview → `devtools`
- [ ] **JWT decoder** — header/payload only; **no** “verified trusted” claim → `devtools`
- [ ] **Subnet / CIDR** (IPv4) — network, range, hosts → `devtools`
- [ ] **Query string builder/parser** — URL ↔ params table → `devtools`
- [ ] **HTML encode/decode** entities → `devtools`
- [ ] **Markdown preview** — careful: sanitize HTML (DOMPurify vendored or text-only) → `devtools`
- [ ] **SQL formatter** (basic pretty) — optional lite lib → `devtools`
- [ ] **.gitignore generator** — stacks checkboxes → `generators`
- [ ] **UUID v7** + nil/max helpers (extend UUID page or sibling) → `generators`
- [ ] **NanoID / random string** (non-password alphabets) — or fold into random-hex page → `generators`
- [ ] **Number base converter** — bin/oct/dec/hex → `devtools`
- [ ] **IPv6 compress/expand** → `devtools`
- [ ] **Dockerfile / K8s YAML** “explain this field” — maybe too heavy; skip unless curated

### Text / content

- [ ] **Remove duplicate lines** already in line-tools — extend: **column extract**, **join lines**, **number lines** - maybe superflous
- [ ] **Word frequency** / top-N terms → `text`
- [x] **Reading time** estimate → covered by **word-counter** (done)
- [ ] **Slugify-only** page if line-tools buried (or deep-link presets)
- [ ] **Lorem** variants: HTML lists, markdown, **name/email fake** (chance.js-free simple lists) → `generators`
- [ ] **Diff**: char-level optional later; ignore-all-ws / ignore-case toggles → polish `text-diff`

### Generators / fun-but-useful

#### Quick wins (realistic effort, good “try it” traffic)

| Idea | Effort | Search / share | Notes |
|------|--------|----------------|--------|
| **Coin flip** | Very low | Medium–good | Classic; fair `getRandomValues`; history of last N flips optional |
| **Yes/No · Magic 8-Ball** | Low | Good | Decision toy; fixed answer lists per locale; no mystical claims in copy |
| **Random number** | Low | Good | Min/max, count, unique optional, integers vs decimals; copy list |
| **Dice roller** | Low–medium | Good | Parse `2d6+3`, `1d20`, advantage later; P&P / RPG crowd |
| **Fantasy name generator** | Medium | Good | Syllable tables: orc / elf / dwarf / dragon…; seed optional; fully offline lists |
| **Passphrase** (word-list password) | Medium | Good | Diceware-style / EFF-like **vendored wordlist**; count + separator; pairs with existing password tool |
| **Color palette from base** | Medium | Good | Tints/shades + export CSS/HEX; pairs with HEX/RGB tool |
| **Lorem alternatives** | Low | Medium | “Hacker / cupcake / …” corpora; extend lorem page or sibling; shareable fun |

- [x] **Coin flip** (+ yes/no + 8-ball) → `games` (`coin-flip`)
- [x] **Yes/No + Magic 8-Ball** (on coin-flip page) → `games`
- [x] **Random number generator** → `games` (`random-number`)
- [x] **Dice roller** (`NdM±K`) → `games` (`dice-roller`)
- [x] **Fantasy name generator** → `games` (`fantasy-name-generator`)
- [ ] **Passphrase generator** — random words from vendored list + separators/digits; entropy note; link from password tool → `generators`
- [ ] **Color palette generator** — one base colour → harmonious palette; copy CSS variables → `generators`
- [ ] **Lorem ipsum alternatives** — themed placeholder packs (extend `lorem-ipsum` or `lorem-fun`) → `generators`

#### Stronger / more build, still on-brand

- [ ] **Character name by genre** — fantasy, sci-fi, cyberpunk, western… (larger tables than single “orc/elf”) → `generators`
- [ ] **Random team generator** — paste names → shuffle into N fair teams → `generators`
- [ ] **Initiative tracker (light)** — add combatants, roll/init, sort, next turn; **localStorage only**; P&P helper not a VTT → `generators`
- [ ] **UUID + pronounceable hybrid** — e.g. `brave-tiger-7f3a` (words + short hex); optional link from UUID tool → `generators`

#### Already listed nearby (keep once)

- [x] **QR code** — vendored lib, size/ECC, PNG+SVG download, colors, Wi‑Fi/URL presets → `generators` (`qr-code-generator`)
- [ ] **Barcode** (Code128) — only if QR goes well → `generators`
- [ ] **Placeholder image** — SVG data-URL by size/text/color (no upload) → `generators`
- [ ] **CSS gradient generator** — copy CSS → `generators`
- [ ] **Open Graph preview** — user pastes title/desc/image URL (image stays client-side if file input) → `devtools`

#### Fun-pack product notes

- Use **Web Crypto** / `getRandomValues` (not `Math.random`) for anything “fair” (dice, coin, RNG, names seeds).
- Wordlists & syllable tables: **ship in-repo** (JSON), no CDN; watch download size (passphrase lists).
- Tone: playful UI OK; avoid gambling framing (“not a casino”, no real-money copy).
- Category stays **`generators`** unless a tool becomes pure utility (palette might cross-link `devtools` contrast checker).

### Health / sport (disclaimer always)

- [ ] **Body fat %** navy/simple formulas — strong disclaimer → `calculators`
- [ ] **One-rep max** estimators — sport disclaimer → `calculators`
- [ ] **Pace ↔ speed** already partly in pace tool — extend splits custom distances

### Money (no live FX API)

- [ ] **Loan / annuity** payment → `calculators`
- [ ] **Compound interest** → `calculators`
- [ ] **Currency math** — user-supplied rate only → `calculators`

---

## Later / optional / careful

### Heavy or policy-sensitive

- [ ] Clickable **world map** TZ (SVG + maintenance) — only after list TZ converter
- [ ] **PDF** tools — large libs; usually avoid
- [ ] **Image compress** — WASM libs; bundle weight
- [ ] **EXIF viewer/strip** — useful + privacy story; needs careful UX
- [ ] **Password strength** meter alone — weak product; keep tied to generator
- [ ] Accounts / cloud sync / “AI rewrite” — **out of scope** (breaks privacy story)

### Platform

- [ ] Shared toast helper in `chrome.js` used by all tools
- [ ] Optional minimal build step (minify) — only if needed
- [ ] E2E smoke (Playwright): lang switch, one tool, contact form mock
- [ ] Mirror deny-rules doc in README for future nginx edits

### Marketing (not code)

- [ ] Show HN / Reddit r/selfhosted / r/devops for **K8s cleaner** + privacy angle
- [ ] German blogs: Dreisatz, MwSt, Impressum-quality tools
- [ ] GitHub public mirror of static site (if not already)

---

## Explicitly out of scope (for now)

- User accounts, comments, server-side document storage  
- Live exchange rates / weather / any API key in the browser without user-owned key  
- Replacing Cloudflare with “no CDN” as a goal  
- Advertising networks that profile users  

---

## Suggested build order (next sessions)

### Track A — utility / SEO (calculators + dev)

1. **Percentage + Dreisatz + MwSt** — fast, DE/EN SEO, pure math  
2. **Unit converter** — one solid page, many dimensions  
3. **Timezone converter (list)** — unlocks meeting planner later  
4. **HEX/RGB/HSL + contrast** — design niche, small code  
5. **Regex tester** — sticky dev traffic next to JSON/YAML/K8s  
6. **JWT decode** + **CIDR** — ops cluster with K8s cleaner  
7. ~~**QR**~~ — shipped (`qr-code-generator`, vendored qrcode-generator)  
8. **Triangle/Pythagoras** — fun differentiator when math pack exists  

### Track B — fun generators (high try-it factor, still private/local)

Prioritise this pack when you want **shareable / playful** tools without heavy math:

1. **Fantasy name generator** (orc / elf / dwarf / …) — spaß + search; syllable data in JSON  
2. **Dice roller** — real notation `2d6+3`, `1d20`; P&P crowd  
3. **Coin flip** + **Yes/No · Magic 8-Ball** — tiny pages or one “decision” toolkit  
4. **Random number generator** — min/max/count/unique (better than browser snips)  
5. **Passphrase generator** — wordlist passwords next to existing password tool  
6. **Color palette from one hex** — after or with HEX/RGB tool  
7. **Lorem alternatives** — cheap content extensions  
8. Later: **genre names**, **team splitter**, **initiative light**, **words+UUID hybrid**

Either track is fine session-to-session; avoid shipping both half-finished.

---

## Done recently (short log)

- Related tools on every tool page; translated titles via manifest + `relatedTools`
- Games category: fantasy names (gender lean, unique batch), dice (notation help), RNG, coin/yes-no/8-ball
- Locale fixes FR/ES/EL (About/errors/8-ball/UI crumbs)
- Tools pack: text, generators, devtools (incl. K8s cleaner, JSON↔YAML, random hex), calculators (time + health + pace)  
- i18n paths, SEO baseline, FAQs on flagships  
- Diff UX: gutter + compact mode  
- Deploy rsync, firewall, host allowlist, docroot denies  
- Umami subdomain + anonymous stats privacy wording  
- Contact form CORS fix; imprint/privacy meta descriptions  

---

## How we add a tool (definition of done)

1. `*.html` with shared chrome, clean URL, EN meta in HTML  
2. `locales/{en,de,fr,es,el,zh}/*.json` + about (+ FAQ if flagship)  
3. `manifest.json` + category id  
4. `sitemap.xml` regenerated for all langs  
5. **Related tools** nav (`#related-tools`) with sensible internal links + `data-related-slug`  
6. README one-liner; tick this file  
7. No new third-party **runtime** CDN; vendor if needed  
8. Privacy: inputs stay local; health/money disclaimers where needed  
9. No leftover English in non-`en` locale strings (About, errors, buttons)
