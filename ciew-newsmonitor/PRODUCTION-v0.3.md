# Production integration — News Monitor v0.3

- Approved UI source: `0ba271b98605f59c629730662657382d5775f711`.
- Published 2026-12-08 after user approval and verified backup.
- `prepare-production.cjs` is a staging-only preparation script. Place it beside an isolated `site/` copy of the existing website containing the approved `/diem-tin-ngay/preview/` files. Do not run it against production. It adds the two UI assets, integrates the home section, creates the daily route and leaves the preview untouched.
- Site changes: `index.html`, `assets/newsmonitor.js`, `assets/newsmonitor.css`, `diem-tin-ngay/index.html`.
- 12 logic tests and 64 browser assertions passed across staging home/daily at 1440/390px; 2 additional existing-section presence checks passed. Live HTTPS and browser mounting confirmed for both public pages.
- Rollback: restore the backed-up home index and remove only the three newly added files; retain the preview and all backups.
- No content data, publication assets, IIS settings or bulletin workflow changes. Do not merge this feature branch into the bulletin main branch merely to publish CIEW.
