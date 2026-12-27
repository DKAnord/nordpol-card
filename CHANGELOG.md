# Changelog

All notable changes to Nordpol Card are documented here. Dates are in Europe/Copenhagen.

## 2.10.1 – 2026-12-27

- **Configurable Compact Telemetry & Cams Placement:** Added `telemetry_position: "top" | "bottom"` (default `"bottom"`) on `NordpolSleigh` (`sleigh.telemetry_position` on `NordpolBoard`) to display Christmas Eve proximity alerts, telemetry, and ETA above the map, plus `cams_position: "top" | "bottom"` (default `"top"`, also accepting `board.cams_position`) on `NordpolBoard` to place the Sleigh/Nice/Elf side pane above cameras on narrow HA Sections and portrait wall tablets, with full 14-language graphical `<ha-form>` and HTML fallback editor support.
- **Web App Browser Language Auto-Detect & Live QR Sync (#6):** Updated `web/i18n.js` to check `navigator.language` / `navigator.languages` before `<html lang>` when `Auto (browser)` is active, and updated `web/app.js` to live-sync the Settings share QR code (`#np-qr-box`) on settings and camera-view edits.
- **SW Cache & Dev Check Gate:** Bumped `web/sw.js` shell cache to `nordpol-shell-v18` and added a zero-dependency `Makefile` check gate (`node --check` + `tools/check_elves.py`).

## 2.10.0 – 2026-12-24

- **Christmas Eve Flight-Phase Cams & Live Sleigh Cam (#5):** Added 5 new 35mm North Pole cinema loops (`cam1..4_flight.mp4` + `cam_sleigh_flight.mp4`) hosted on `gh-pages` / `nordpol.pages.dev` (31 total clips). While Santa is airborne (real Christmas Eve flight or `✈️ Test flight` demo), `NordpolCams` automatically switches all 4 rooms to quiet empty post-departure scenes (`periods.flight`), surfaces a 1-tap **`🛷 Sleigh Cam`** toggle in the 4-cam grid header (`#sleighbtn`), and leads the 1-view cycle rotation with Sleigh Cam (5 dots: `🛷`, `1..4`). Falls back gracefully to time-of-day clips when flight clips are absent (e.g. offline hosts) or opted out via `cams.flight_cams: false`.
- **Test Flight Sync & Optional `target: "eta"`:** Synced `NordpolSleigh`'s `✈️ Test flight` demo phase across both `NordpolHero` (`ticker_fly`) and `NordpolCams` (`flight` + Sleigh Cam). Added optional `target: "eta"` (in `dist/nordpol-card.js`, `web/storage.js`, and all 14 `ED_H` tooltips) to lock the Hero countdown directly to `sleigh.eta` without changing default `12-24 18:00` / `12-25 00:00` behavior.
- **14-Language Parity, CI & SW Cache:** Added `periods.flight`, `cam_sleigh_btn`, `cam_sleigh_label`, and `cam_sleigh_back` across all 14 languages; upgraded `.github/workflows/pages.yml` media integrity guard from 26 → 31 clips; bumped `web/sw.js` cache to `nordpol-shell-v17`.

## 2.9.3 – 2026-12-24

- **Hero Ticker / Sleigh Flight Sync (#4):** Synced `NordpolHero`'s status ticker with the Sleigh Tracker's real-time flight phase (sharing `sleighRoute` and forwarding `sleigh` flight config from `NordpolBoard`) and added localized in-flight `ticker_fly` messages across all 14 languages so pre-flight/departure-imminent messages switch to live in-flight status once Santa departs and post-flight status once landed.
- **SW Cache:** Bumped `web/sw.js` shell cache to `nordpol-shell-v16`.

## 2.9.2 – 2026-12-20

- **Contrast, URL Safety & Lifecycle Hardening:** Opaque dark unselected tab styling on `NordpolBoard` (fixing light-theme contrast), tighter `_av()` regex blocking protocol-relative `//` URLs, same-origin relative path check for `home_button.path` `pushState`, `AbortController` + post-await guards on `NordpolCams._probe` / `_doUpdate` / `_glitch()`, Parent Mode + `_fallback` / `_writeLog` detach cleanup on `NordpolNice`, tracked 4s `location.reload` timer and stranded `.elf-toast` cleanup on `NordpolBoard`, pre-`setConfig` and partial `hass={}` guards across all 6 card classes, and `try/catch` around `localStorage`.
- **Responsive Layout, Accessibility & Editor Polish:** Container-query narrow-column collapse (`NordpolBoard`, `NordpolHero`, `NordpolCams .lost`), `color-scheme` editor fallbacks, proper `tablist`/`tabpanel` wiring, keyboard-accessible `#htitle`/`#sl`, `trapTab()` + `Escape` + focus return on modals (`#ltrModal`, `#pindlg`, `#dlg`), focus retention on re-renders, `≥32px` mobile tap targets, padded `NordpolSleigh` SVG `viewBox`, localized `pin_back`/`elf_prev`/`elf_next` across all 14 languages, and +55 regression checks in `tests/behavior.html`.
- **SW Cache:** Bumped `web/sw.js` shell cache to `nordpol-shell-v15`.

## 2.9.1 – 2026-12-19

- **Modal & Listener Cleanup (PR #3):** Added `_closeFull()` and `_closeLetterModal()` cleanup hooks on `NordpolCams` (`_build()`, `disconnectedCallback()`, and reopen paths) to eliminate document-level modal, interval, and capture-phase `keydown` leaks, guarding focus restoration with `isConnected`.
- **Tablet Wake Resume & Video Lifecycle (`NordpolCams`):** Added `_pauseVideos()` / `_resumeVideos()` (supporting both 4-view grid and 1-view cycle modes), cleared existing timers before re-arming in `connectedCallback()`, and registered a single `visibilitychange` listener (removed on disconnect) so wall tablets recover video playback and clock ticks smoothly after sleep.
- **Smooth Rooftop Shimmer & Zero-Churn Sleigh Updates (`NordpolSleigh`):** Split `#info` into `#rooftop-slot` and `#info-body` with last-HTML guards so `.rooftop-alert` keeps its DOM node across ticks (preventing `rooftop-glow` animation resets and screen-reader re-announcements), identical parked/flight ticks avoid DOM churn, and `connectedCallback()` clears existing intervals before re-arming.
- **CI Media Integrity & SW Cache:** Added `cam_elf_peek.mp4` to `.github/workflows/pages.yml`'s 26-clip integrity guard and bumped `web/sw.js` cache to `nordpol-shell-v14`.

## 2.9.0 – 2026-12-19

- **v2 Cinema Media Parity & `cam_elf_peek.mp4` Auto-Wire (`dist/nordpol-card.js`, `web/sw.js`):** Bumped `VER` to `"2.9.0"` and added `?v=2.9.0` cache-busting to remote `cam*.mp4` / `cycle*.mp4` / `cam_elf_peek.mp4` / `mailroom_letter*.mp4` URLs so browsers and HA pick up the newly rendered v2 clips immediately. Upgraded `NordpolCams.applyCamPrank("cam_peek")` resolution order: (1) explicit `elf_peek_clip` override, (2) local `${dir}/cam_elf_peek.mp4?v=2.9.0` when local clips are enabled (HEAD-probed and cached), (3) remote `${rdir}/cam_elf_peek.mp4?v=2.9.0` when `remote !== false`, (4) instant graceful fallback to inline SVG elf on error or `prefers-reduced-motion`. Verified `mailroom_letter.mp4` default `letter_cue` (`start: 9.0, stampAt: 14.8, end: 17.0, x: 52, y: 83, w: 36, rot: -0.4, tilt: 19`) matches the 24.0s v2 spec. Bumped service worker cache to `nordpol-shell-v13`.
- **Christmas Eve Magic Mode ("Juleaften Special", ALL 14 languages):**
  - Added haversine distance calculation (`_distKm`), Live Flight Telemetry Strip (Distance in `km`, Altitude in `m`, Rudolph's nose `100%`), and Recent Deliveries mini-ticker (`sl_recent`) during flight/demo mode in `NordpolSleigh`.
  - Added shimmering golden Rooftop Proximity Magic Alert (`toHome <= 30 && toHome > -15`, switching copy at `toHome <= 3` overhead), dispatching `"sleighbell"` SFX + triggering `Snow.flurry()` once per approach (resets after exiting the window).
  - Upgraded Eve Checklist with a golden progress bar (`done/total`) and celebratory `.all-done` shimmer + `Snow.flurry()` + `"sleighbell"` chime on checking the final box.
  - Added zero-asset `"sleighbell"` Web Audio synthesis in `web/audio.js` and a 1-click **"Christmas Eve Preview"** Quick Action (`#np-eve-preview` / `startEvePreview()`) in `web/app.js` across all 14 languages (`en`, `da`, `fr`, `de`, `es`, `sv`, `nb`, `nl`, `fi`, `pl`, `it`, `pt`, `cs`, `hu`), XSS-safe (`T`/`esc()`).
- **Deploy Checklist & Tests (`docs/V2_MEDIA_DEPLOY.md`, `tests/`):** Documented the verified 14-clip `media/nordpol-videos.zip` manifest and post-approval commands for `gh-pages`, `main`/tag `v2.9.0`, and Home Assistant deployment; expanded `tests/behavior.html`, `tests/escaping.html`, and `tests/web.html` with `v29` resolution, haversine, rooftop alert, Eve checklist celebration, XSS, and 14-language rendering coverage.

## 2.8.0 – 2026-12-11

- **Mischievous Elf ("Drillenisse") Prank Engine (`mischief`, `mischief_trigger`):** Today's elf occasionally peeks out from the board edge to pull one of 6 harmless, tap-to-catch visual pranks across all 14 languages: Snowball Splat on a cam (tap 3× to wipe), Upside-Down Cam flip, Countdown `999` sabotage, visual-only Fake Nice List entry (never modifies `todo.*`), Sticker Bomb + tilted cams, and CCTV Lens Peek (plays optional `cam_elf_peek.mp4` or falls back to an animated SVG elf + breath-fog lens). Includes `off`/`rare`/`normal`/`cheeky` scheduling, 1s long-press on the Elf tab, `input_button.nordpol_elf_prank` in `helpers/nordpol_package.yaml`, and a daily caught counter.
- **Date-Aware North Pole Status Ticker (`hero.show_ticker`):** Rotating workshop & pre-flight status pill in the Hero header that evolves through December (`ticker_early`, `ticker_mid`, `ticker_late`, `ticker_final` with `{home}` weather check, `ticker_eve`, `ticker_off`).
- **Progressive December Atmosphere & Snow Flurry (`hero.atmosphere`):** Snow intensity, fairy-light twinkle speed, and a subtle northern-lights aurora shimmer ramp up as Christmas Eve approaches; tapping the Hero title/countdown pill (or shaking a phone on the Web App) triggers a 3.5s snow flurry (`Snow.flurry()`).
- **Christmas Eve Readiness Checklist (`sleigh.eve_checklist`):** Localized 4-item checklist on the Sleigh tab (`auto` on Dec 22–24 or during test flight, `on`, `off`) with cultural touches (porridge for the elf in `da`/`sv`/`nb`/`fi`, cookies & milk elsewhere) persisted in `localStorage`.
- **Visual Editors & Web App (`dist/nordpol-card.js`, `web/`):** Exposed `mischief`, `mischief_trigger`, `eve_checklist`, `show_ticker`, and `atmosphere` in the visual editors (`<ha-form>` + HTML fallback), added Web App Settings + Quick Actions (`Trigger Elf Prank`, `Snow Flurry!`), Web Audio `prank`/`poof`/`flurry` chimes, shareable `#hash` flags (`ms`, `tk`, `at`, `ec`), and bumped `sw.js` to `nordpol-shell-v12`.

## 2.7.0 – 2026-12-09

Thanks to `@Naumsede` for the detailed family setup feedback and suggestions ([#2](https://github.com/DKAnord/nordpol-card/issues/2))!

- **Board Countdown Centering (`NordpolHero`):** Centered `.u` countdown digit boxes and `:host(.compact) #body` inside the compact tablet board hero so digits and unit labels no longer inherit left alignment.
- **Pane-Scoped Parent PIN Keypad (`NordpolNice`):** Scoped `.pindlg` over the Nice List `<ha-card>` (`position: absolute; inset: 0`) so the PIN keypad opens directly above the Nice List pane where you held/tapped instead of full-screen center, with `min-height: 400px` expansion (`.pin-open`) and `scrollIntoView` on short cards.
- **Save Mailroom Letters to Home Assistant (`cams.letter_store`):** Added optional `cams.letter_store` (`todo.*` entity) to persist letters submitted via the in-card Mailroom composer (`todo.add_item` with localized unescaped item titles like `Letter from {name} ({time})` / `Letter to Santa ({time})` and the wish text as description) across all 14 languages, while keeping `nordpol-letter-sent` and the Mailroom animation intact.
- **Nice List Percent Label & Configurable Auto-Lock (`nice.show_percent`, `nice.lock_after`):** Added optional `show_percent` (`true`/`false`) to show a centered percentage badge inside each child's Nice score bar, and `lock_after` (seconds, default `120`, range `1–3600`, formatted dynamically in all 14 languages) to customize Parent Mode auto-lock timing.
- **`elf.entity` Advent Navigation Fallback (`NordpolElf`):** Preserved the December Advent `◀ / ▶ / Today` history bar whenever `elf.entity` is empty, `unknown`, or `unavailable`, only hiding it while the sensor actively supplies an elf (and keeping the selected past day across unrelated HA state updates).
- **Visual Editors & Web App (`dist/nordpol-card.js`, `web/`):** Exposed `letter_store`, `show_percent`, and `lock_after` in the Home Assistant visual editors (`<ha-form>` + HTML fallback) across all 14 languages, added `show_percent` (`sp=1`) and `lock_after` (`la`) to the Web App Settings drawer & shareable `#hash` links, and bumped the PWA shell cache to `nordpol-shell-v11`.

## 2.6.2 – 2026-12-01

- **Optional Nice List Parent PIN (`nice.pin` / `pin`):** Added optional PIN protection before unlocking Nice List Parent Mode (or adding the first child on an empty list), preventing reading-age siblings from deducting each other's points. Leave blank to keep the existing 1-second hold; numeric PINs present a touch-friendly masked keypad with keyboard digit/backspace/Esc support and shake feedback on mistakes, while alphanumeric codes show a masked text prompt.
- **Visual Editor, Web App & 14 Languages:** Added the optional `Parent PIN` field across the board and standalone Nice List visual editors (`<ha-form>` + HTML fallback), Web App Settings (`parent_pin`, strictly excluded from shared `#hash` setup links), and full translations across all 14 languages; bumped the Web PWA shell cache to `nordpol-shell-v10`.

## 2.6.1 – 2026-11-28

- **Mailroom Letter Clip Upgrade (`mailroom_letter.mp4`):** Replaced the `v2.6.0` Mailroom letter arrival video with a cleaner `Veo 3.1 - Quality` (`x2` candidate-selected, `-crf 20`) 24-second production featuring grounded tabletop props (pneumatic chute & wicker tray on the left oak table, clear workspace + brass stamp, crimson velvet Santa mailbag on the right) and visible sepia cursive scripture on the opened physical parchment before the wish overlay rises in (`letter_cue` calibrated to `9.0s–17.0s`, `stampAt: 14.8`, `x: 52`, `y: 83`, `w: 36`, `rot: -0.4`, `tilt: 19`).
- **Cache Busting (`dist/nordpol-card.js`, `web/sw.js`):** Appended `?v=${VER}` to remote `mailroom_letter` URLs so browsers bypass the 7-day `/media/*` cache and load the updated video immediately, and bumped the PWA shell cache to `nordpol-shell-v9`.

## 2.6.0 – 2026-11-28

- **1-View Cycle Mode (`cams.view: "cycle"` / `#viewbtn`):** Toggle between the classic 4-view CCTV wall (`view: "grid"`, default) and a single-screen 4-scene cycle view (`view: "cycle"`) with dual-`<video>` background preloading, `1..4` scene dots, visual-editor support (`nordpol-board-card` & `nordpol-cam-card`), and 12 dedicated 25-second perspective-shifted clips (`cycle1..4_{morning,day,evening}.mp4`, with automatic fallback to `cam1..4_*`).
- **Letter-to-Santa Live Mailroom Spotlight (`#ltrbtn`, `triggerLetter({ child, text })`, `cams.letter_cue`):** Added an in-card wish composer dialog and programmatic `triggerLetter` hook across all 14 languages; highlights CAM 03 Mailroom, plays a dedicated 25-second pneumatic-tube arrival clip (`mailroom_letter.mp4`), and unfolds an XSS-safe aged-parchment overlay showing the wish + `★ RECEIVED · NORTH POLE ★` stamp timed to the wax stamper (`cams.letter_cue`).
- **Card UX & Advent History:** Added visible `✈️ Test flight` / `⏹` toggle button (`#demobtn`), drag-safe `#holdpill` Parent Mode button, visible `NordpolElf` header in tab mode, gift-tag joke reveal pill, December Advent history (`◀ / ▶ / Today` + `⭐ done/24`), cam buffering & hover expand indicators, and desktop typography/flex refinements.
- **Standalone Public Web App (`web/`):** Zero-build PWA live at [nordpol.pages.dev](https://nordpol.pages.dev/) and GitHub Pages (`LocalStorageBackend`, 14-language Settings drawer including grid/cycle view toggle, Santa's Mailroom Postbox + Parent Inbox, printable Nice List certificate, clickable city picker, optional Web Audio chimes, offline QR sharing, and optional cookie-free visitor counter).

## 2.5.1 – 2026-11-22

- **Languages:** Added built-in **Hungarian (`hu`)** — card strings, visual-editor labels, helpers and dropdown options, 16 sleigh-route country names, and 30 localized elves (jokes and daily tasks). Auto-detected from `language: hu`, `<html lang="hu-HU">` or a Hungarian browser; dates and numbers use `hu-HU` (“december 24.”).
- Countdown default for `hu` is `12-24 18:00` (Szenteste), like `da`/`de`/`sv`/`nb`/`fi`/`pl`/`cs`.
- Local touches: the nice list is *A Mikulás aranykönyve*, a naughty score means *virgács* in the boot, Jézuska brings the presents on Szenteste, and the elves follow the Hungarian December (boots in the window on 5 December, Mikulás on 6 December, Luca-búza on 13 December, bejgli on 23 December, the bell on Szenteste; szaloncukor, halászlé and the Budapest Christmas fair in the sleigh news).
- Example: `examples/dashboard.hu.yaml`.
- Tests: Hungarian added to every language loop (editor labels/helpers, placeholders/HTML, list lengths, all-cards render, elf date format, fallback editor placeholder), plus new checks for `langOf` auto-detect (config, `<html lang>`, `navigator.language`), the `hu` countdown default, `hu-HU` date labels, `LANG_OPTS`/overlay/CCTV options for every language, and long Hungarian words at 320 px (longest elf name, sleigh in flight, after Christmas, board tabs).

## 2.5.0 – 2026-11-21

- **Languages:** Added built-in **Norwegian Bokmål (`nb`)**, **Dutch (`nl`)**, **Finnish (`fi`)**, **Polish (`pl`)**, **Italian (`it`)**, **Portuguese (`pt`, European)** and **Czech (`cs`)** — card strings, visual-editor labels and helpers, 16 sleigh-route country names, and 30 localized elves (jokes and daily tasks) per language.
- Auto-detect: `nb` also matches browser/HA prefixes `no` and `nn`. Countdown default remains `12-24 18:00` for `nb`/`fi`/`pl`/`cs`, and `12-25 00:00` for `nl`/`it`/`pt` (same mechanism as existing `fr`/`es`). Celebration date `date` still defaults to `12-24` unless set, matching `fr`/`es`.
- Examples: `examples/dashboard.nb.yaml`, `.nl.yaml`, `.fi.yaml`, `.pl.yaml`, `.it.yaml`, `.pt.yaml`, `.cs.yaml`.
- Translation review of the seven new language packs: tighter, more faithful wording where meaning had drifted; native jokes where English puns did not carry; local gift-bringer names in UI strings (Julenissen, Kerstman, Joulupukki, Święty Mikołaj, Babbo Natale, Pai Natal, and Czech **Ježíšek** in place of Santa); and a few local Christmas-tradition touches in elves, daily tasks and sleigh news.
- Visual editor: camera overlay and CCTV filter dropdown labels are now translated per language. `nordpol-board-card` reports `getGridOptions()` like the other cards (`columns: "full"`, `rows: "auto"`).
- Docs: added this changelog, refreshed the publishing checklist, documented the hosted cam clips in the JS header, and pinned `hacs/action` to a commit SHA.

### Fixes (2.5.0)

- **Countdown fits narrow columns and 320 px phones:** digits, labels and the nights pill scale with the card width (container query units), so nothing is clipped in 1/3 columns, Sections, or on small phones (all 13 languages, 3-digit day counts).
- **Countdown is right when the browser and the configured time zone disagree on DST** (e.g. a tablet in New York or Sydney showing Copenhagen time in late October or March). It was off by 1–2 h; the target is now computed as an absolute instant in the configured zone. The sleigh progress uses the same instant.
- **Nice list keeps every tap:** quick taps (or a slow Home Assistant) no longer lose points (+1 +1 now gives 82, not 81), every tap gets its log line, the `📜 log` item is created only once, and a failed write shows the error banner and rolls back instead of failing silently.
- **No more 404s from the cam card:** a default install used to probe 24 missing `/local/nordpol/*.mp4` files on every load (console errors, slower start). The hosted clips are now used directly; local probes happen once per clip only when you opt in, with in-flight de-duplication and a bounded 10-minute recheck.
- **Live config changes apply immediately** on a mounted card: switching the nice list `store` re-subscribes, `snow` follows setConfig, and the elf card shows its `entity` right away.
- **Christmas week is consistent across cards:** hero, sleigh and elf now agree on when the celebration and the after-Christmas window start and end (24/25/26 December, New Year, a custom `date` such as `01-07`), in the configured time zone.
- **Elf of the day date label** no longer switches format on 25 December (“December 25” stays “December 25”, not “25 December”).
- **Visual editor:** the countdown hint in the fallback board editor shows the right default for `nl`/`it`/`pt` (`12-25 00:00`) and for custom dates.
- **Card picker and editor previews are quiet:** no page-wide snow, no video downloads and no file probes from the preview tiles.
- **Accessibility:** respects *reduce motion* (no snow, twinkle, wobble, glitch, blinking or noise animation); keyboard access with Enter/Space for the nice-list title (parent mode), sleigh title (demo), elf joke and task, and cam tiles; fullscreen cams are a focused dialog that closes with Esc; the countdown is a timer and the board tabs a tab list for screen readers.
- **Helper package** (`helpers/nordpol_package.yaml`): `script.nordpol_give_points` was rejected by Home Assistant at startup (`selector: { text: {} }`), and both scripts wrote the log to `input_text.nordpol_elf_log`, which the card only reads with `log_entity`. They now write to the `📜 log` to-do item by default (optional `log_entity` field for the input_text variant). Tested in a real Home Assistant.

### Changed (2.5.0)

- **Your own cam clips need `cams.prefer_files: true`.** Local `/local/nordpol` clips are no longer looked for automatically (that caused the 404s above). Set `prefer_files: true` (local first, hosted fallback) or `remote: false` (local only, never contacts github.io). Setting `file_dir` or a cam `file` also turns local clips on.
- `hacs.json` declares the minimum Home Assistant version: `2024.8.0`.
- README: privacy note about the github.io clips and how to opt out, and documentation for `cams.remote`, `remote_dir`, `prefer_files`, `fill_lost`, `lost_label`, `period_labels`, board `min_version`, and `nice.log_entity`.
- Tests: new behaviour suite (`tests/behavior.html`, run by `node tests/run.mjs`) with a fake Home Assistant and clock, run under Copenhagen, New York and Sydney time zones, at 320 px, and with reduced motion; `tools/check_elves.py` asserts the elf lists match `tools/elves_data.py`; `tests/ha/test_helpers.py` runs the helper package in a real Home Assistant. All three run in CI.

## 2.4.5 – 2026-11-21

- Added Swedish (`sv`) translation (card strings, visual editor, sleigh country names, 30 elves) — thanks @CrallH ([#1](https://github.com/DKAnord/nordpol-card/pull/1)).

## 2.4.4 – 2026-11-20

- Default 4 cams, stricter hosted-video probe (require a `video/*` content type), visual-editor Nice list hint, and a simplified Marketplace-first README.
- (From the same window:) headless browser test suite in CI.

## 2.4.3 – 2026-11-20

- Serve hosted cam clips via GitHub Pages with a `video/mp4` content type, so they play on iOS/Safari.

## 2.4.2 – 2026-11-20

- Home Assistant graphical card configuration (`getConfigForm` / board visual editor) and Marketplace/HACS prep.

## 2.4.1 – 2026-11-20

- Responsive typography, cam overlay sizing, and a strings-escaping fix.

## 2.4.0 – 2026-11-20

- Added full built-in French (`fr`), German (`de`), and Spanish (`es`) translations across all cards, the visual editor, sleigh radar country names, and 30 localized elves per language.
- Countdown, camera clock/periods, and elf calendar respect `time_zone` (falling back to Home Assistant's `time_zone`, then the browser). Visual editor field for `hero.target`. Default countdown target `12-25 00:00` for `fr`/`es`, `12-24 18:00` otherwise (or `00:00` when a custom `date` is set). Top-level `target` and `time_zone` on the board card are forwarded to child cards.
- Added `examples/dashboard.fr.yaml`, `.de.yaml`, and `.es.yaml`.
