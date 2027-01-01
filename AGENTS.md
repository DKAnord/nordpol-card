# Repository Guide (`nordpol-card`)

14-language, zero-build Christmas Lovelace bundle for Home Assistant (`dist/nordpol-card.js`), paired with a companion web app (`web/`), HA helper package (`helpers/nordpol_package.yaml`), and per-language dashboard examples (`examples/dashboard.<lang>.yaml`).

## Architecture & Entry Points
- Card bundle: `dist/nordpol-card.js` exports `NordpolBoard` plus 5 standalone cards (`NordpolHero`, `NordpolCams`, `NordpolNice`, `NordpolElf`, `NordpolSleigh`), config editors, and embedded `I18N`.
- Translations & data: `tools/elves_data.py` and `tools/check_elves.py`.
- Companion web app: `web/` (`app.js`, `storage.js`, `i18n.js`, `tz-cities.js`, `audio.js`, `pulse.js`, `qr.js`, `extras.js`, `sw.js`) and `tools/nordpol-pulse-worker/worker.mjs`.
- Tests: `tests/run.mjs` (browser/CDP test suite) and `tests/ha/test_helpers.py` (real Home Assistant helper test).

## Hard Invariants
- Never commit `.mp4` video blobs to `main`; hosted media clips live strictly on the orphan `gh-pages` branch.
- Keep all 14 supported languages (`en`, `da`, `fr`, `de`, `es`, `sv`, `nb`, `nl`, `fi`, `pl`, `it`, `pt`, `cs`, `hu`) in 1:1 key parity with `I18N.en`.
- Keep all 30 unique elf entries and jokes per language synchronized 1:1 with `tools/elves_data.py`, plus aligned across editor/UI tables and `examples/dashboard.<lang>.yaml`.
- Keep `hacs.json` `homeassistant` minimum version formatted as `YYYY.M.P`.
- Never commit private LAN/tailnet IP addresses, local filesystem paths, personal names, tokens, or notification webhook URLs.
- Never create or push release tags unless explicitly requested.

## Verification
- Fast check:
  ```sh
  make check
  ```
  (Runs `node --check dist/nordpol-card.js` and `python3 -B tools/check_elves.py`.)
- Web & worker syntax:
  ```sh
  for f in web/app.js web/storage.js web/i18n.js web/tz-cities.js web/audio.js web/pulse.js web/qr.js web/extras.js web/sw.js tools/nordpol-pulse-worker/worker.mjs; do
    node --check "$f"
  done
  ```
- Browser suite: `node tests/run.mjs`.
- When modifying `helpers/nordpol_package.yaml`: `python3 tests/ha/test_helpers.py` (requires Home Assistant installed in Python).
