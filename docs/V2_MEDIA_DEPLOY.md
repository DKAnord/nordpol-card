# v2.9.0 Cinema Media Publish & Home Assistant Deploy Checklist

Staged checklist for publishing the 14 re-rendered v2 North Pole cinema clips (`media/nordpol-videos.zip`, git-ignored on `main`) alongside `v2.9.0` (`VER = "2.9.0"`, `nordpol-shell-v13`).

> [!IMPORTANT]
> **Approval gate:** Do **not** run any `git push`, `gh-pages` push, tag creation, or live Home Assistant deployment until approved by the maintainer.

## 1. Verified Zip Manifest (`media/nordpol-videos.zip`)

Verified via read-only `unzip -l media/nordpol-videos.zip` (`14` files, `35,667,569` bytes total):

| # | Filename | Bytes | Card Reference (`dist/nordpol-card.js`) | Action on `gh-pages/media/` |
|---|---|---:|---|---|
| 1 | `cam1_morning.mp4` | 2,820,974 | `cam1_morning.mp4?v=2.9.0` | Replace v1 |
| 2 | `cam1_day.mp4` | 2,841,581 | `cam1_day.mp4?v=2.9.0` | Replace v1 |
| 3 | `cam1_evening.mp4` | 2,779,498 | `cam1_evening.mp4?v=2.9.0` | Replace v1 |
| 4 | `cam2_morning.mp4` | 2,032,208 | `cam2_morning.mp4?v=2.9.0` | Replace v1 |
| 5 | `cam2_day.mp4` | 2,161,062 | `cam2_day.mp4?v=2.9.0` | Replace v1 |
| 6 | `cam2_evening.mp4` | 1,937,151 | `cam2_evening.mp4?v=2.9.0` | Replace v1 |
| 7 | `cam3_morning.mp4` | 1,889,874 | `cam3_morning.mp4?v=2.9.0` | Replace v1 |
| 8 | `cam3_day.mp4` | 2,093,880 | `cam3_day.mp4?v=2.9.0` | Replace v1 |
| 9 | `cam3_evening.mp4` | 1,943,917 | `cam3_evening.mp4?v=2.9.0` | Replace v1 |
| 10 | `cam4_morning.mp4` | 1,935,112 | `cam4_morning.mp4?v=2.9.0` | Replace v1 |
| 11 | `cam4_day.mp4` | 2,101,535 | `cam4_day.mp4?v=2.9.0` | Replace v1 |
| 12 | `cam4_evening.mp4` | 1,784,992 | `cam4_evening.mp4?v=2.9.0` | Replace v1 |
| 13 | `cam_elf_peek.mp4` | 2,388,849 | `cam_elf_peek.mp4?v=2.9.0` | Add new (26th clip) |
| 14 | `mailroom_letter.mp4` | 6,956,936 | `mailroom_letter.mp4?v=2.9.0` | Replace v1 (`letter_cue` matched: `start: 9.0, stampAt: 14.8, end: 17.0, x: 52, y: 83, w: 36, rot: -0.4, tilt: 19`) |

All 12 existing `cycle1..4_{morning,day,evening}.mp4` clips on `gh-pages/media/` remain untouched (total hosted library grows from 25 to **26** clips). Note that `media/nordpol-videos.zip` and all `.mp4` files stay strictly excluded from `main`.

## 2. Post-Approval Step A — Publish 14 v2 Clips to Orphan `gh-pages/media/`

Push `gh-pages` **before** pushing `main` so `.github/workflows/pages.yml` syncs the updated media library directly to GitHub Pages and Cloudflare Pages (`nordpol.pages.dev`).

```bash
# Run from the nordpol-card repo root
git worktree add /tmp/nordpol-gh-pages gh-pages

# Unpack all 14 v2 clips into gh-pages/media/ (preserving existing cycle*.mp4)
unzip -o media/nordpol-videos.zip -d /tmp/nordpol-gh-pages/media/

# Confirm 26 non-empty MP4s exist (12 cam + 12 cycle + cam_elf_peek + mailroom_letter)
ls -lh /tmp/nordpol-gh-pages/media/*.mp4 | wc -l
test -s /tmp/nordpol-gh-pages/media/cam_elf_peek.mp4
test -s /tmp/nordpol-gh-pages/media/mailroom_letter.mp4

# Commit & push gh-pages
git -C /tmp/nordpol-gh-pages status -s
git -C /tmp/nordpol-gh-pages add media/*.mp4
git -C /tmp/nordpol-gh-pages commit -m "media: upgrade 13 v2 cinema clips and add cam_elf_peek.mp4"
git -C /tmp/nordpol-gh-pages push origin gh-pages

# Clean up temporary worktree
git worktree remove /tmp/nordpol-gh-pages
```

## 3. Post-Approval Step B — Push `main` and Tag `v2.9.0`

```bash
# Confirm zero .mp4 or .zip files are tracked/staged on main
git status
git ls-files '*.mp4' '*.zip'   # expected: tests/fixtures/tiny.mp4 only

# Commit staged v2.9.0 changes if not already committed, then push + tag
git push origin main
git tag -a v2.9.0 -m "v2.9.0: v2 cinema media parity, cam_elf_peek.mp4, Christmas Eve Magic Mode"
git push origin v2.9.0
```

After pushing:
1. Verify GitHub Actions **Validate**, **Release Asset** (attaches `dist/nordpol-card.js` to release `v2.9.0`), and **Deploy Web App to GitHub Pages** (mirrors `web/`, `dist/nordpol-card.js`, and all 26 clips to `nordpol.pages.dev`) all finish green.
2. Verify `https://dkanord.github.io/nordpol-card/media/cam_elf_peek.mp4?v=2.9.0` and `https://nordpol.pages.dev/media/cam_elf_peek.mp4?v=2.9.0` return `200` with `Content-Type: video/mp4`.

## 4. Post-Approval Step C — Deploy to Home Assistant (`VM 100`)

Replace `<ha-ssh-alias>` with your SSH alias and `<ha-resource-dir>` with your Lovelace resource folder (for HACS/Marketplace installs typically `/homeassistant/www/community/nordpol-card`; for manual installs `/homeassistant/www`).

```bash
# 1. Create a Supervisor backup before touching HA files
ssh <ha-ssh-alias> 'ha backups new --name "nordpol_v290_predeploy"'

# 2. Back up existing card bundle and local media (if present)
ssh <ha-ssh-alias> 'cp -p <ha-resource-dir>/nordpol-card.js <ha-resource-dir>/nordpol-card.js.bak_v280 2>/dev/null || true'
ssh <ha-ssh-alias> 'mkdir -p /homeassistant/www/nordpol'

# 3. Generate gzip sidecar locally and upload card + .gz
gzip -9 -c dist/nordpol-card.js > /tmp/nordpol-card.js.gz
scp dist/nordpol-card.js /tmp/nordpol-card.js.gz <ha-ssh-alias>:<ha-resource-dir>/
rm -f /tmp/nordpol-card.js.gz

# 4. Upload all 14 v2 clips to /homeassistant/www/nordpol/ (for cams.prefer_files: true or offline mode)
mkdir -p /tmp/nordpol-v2-clips
unzip -o media/nordpol-videos.zip -d /tmp/nordpol-v2-clips
scp /tmp/nordpol-v2-clips/*.mp4 <ha-ssh-alias>:/homeassistant/www/nordpol/
rm -rf /tmp/nordpol-v2-clips

# 5. Verify uploaded files & sizes on HA
ssh <ha-ssh-alias> 'ls -lh <ha-resource-dir>/nordpol-card.js* /homeassistant/www/nordpol/*.mp4'
```

Finally:
- Bump the Lovelace resource query string to `?v=<cache-buster>-v2.9.0` (or refresh Marketplace/HACS) and set `min_version: "2.9.0"` on your board card if desired so wall tablets reload automatically.
- Run a hard refresh (or *Settings → Companion App → Troubleshooting → Reset frontend cache*), open the Sleigh tab, and confirm **Christmas Eve Magic Mode** and `cam_elf_peek.mp4` play smoothly.
