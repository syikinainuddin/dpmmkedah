-- 0011_marketplace_staff_authors.sql: Allow admin and secretariat staff to author listings
ALTER TABLE marketplace_listings
  ALTER COLUMN member_id DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS author_user_id uuid REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_marketplace_author_user
  ON marketplace_listings(author_user_id);
