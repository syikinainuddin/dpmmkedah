DPMM Kedah Dashboard Patch
=========================
Unzip this archive into the root of your `dpmmkedah-main` repository so the files
merge into `drizzle.config.ts` and `src/`.

Included files:
- drizzle.config.ts (adds ./src/db/schema-ecosystem.ts)
- src/db/index.ts (exports both schema.ts and schema-ecosystem.ts)
- src/app/admin/layout.tsx (adds Marketplace, Bulletin, Directory nav links)
- src/app/admin/page.tsx (adds Ecosystem cards on the main admin dashboard)
- src/app/portal/_components/bottom-nav.tsx (adds Directory tab)
- src/app/admin/marketplace/page.tsx
- src/app/admin/buletin/page.tsx
- src/app/admin/direktori/page.tsx
- src/app/portal/direktori/page.tsx

Note: If your existing src/app/admin/layout.tsx or src/app/admin/page.tsx contains
custom authentication/role checks, merge those checks back in before deploying.

After copying, run:
  psql "$DATABASE_URL" -f db/sql/0008_ecosystem.sql
  psql "$DATABASE_URL" -f db/sql/0009_english_lookup_labels.sql
  npm run build
  git add .
  git commit -m "Wire marketplace, bulletin, and directory into dashboards"
  git push
