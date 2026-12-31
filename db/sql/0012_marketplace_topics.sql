-- 0012_marketplace_topics.sql: Searchable interests and topics for marketplace listings
ALTER TABLE marketplace_listings
  ADD COLUMN IF NOT EXISTS topics text NOT NULL DEFAULT '';
