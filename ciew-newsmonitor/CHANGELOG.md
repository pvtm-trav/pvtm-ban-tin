# v0.3 — 2026-12-08

- Reading-first layout, compact inline counts, one search field, advanced filters and calendar/date range collapsed by default.
- Default title list, summary toggle, source details; five existing period buttons retained. No data/schema change.
- Preview only; production unchanged.

# v0.2.1 - 2026-12-08
- Remove Yesterday, This week, and Last month from quick period buttons. Keep date calculations and custom ranges unchanged.

# PVTM News Monitor v0.2

- Adds day/week/month/custom/all archive filters and a count calendar, using Vietnam time.
- Adds accent-insensitive query, market, category, verification filters, quick/summary/calendar modes and source dialog.
- Existing published `window.PVTM_CONTENT` is read-only. No data, credentials, backup or internal records are included here.
- Standalone preview: place preview.html as index.html next to newsmonitor.js and newsmonitor.css; it expects existing /assets/content.js and /assets/styles.css.
- Integrated staging: load scoped CSS and deferred JS after existing app and content scripts; existing #daily markup is retained and hidden only after mount. No change to app.js or content.js.
- Validate with `node --check newsmonitor.js` and `node test-newsmonitor.cjs <authorized local content.js>`.
- Production requires separate approval, fresh backup, smoke test, and rollback; never merge this isolated feature branch to trigger bulletin release without review.
- Limitations: client-side filtering of current public archive, not new database/RAG, no new publishing or approval system, no dedicated structured product/case fields in existing schema.
