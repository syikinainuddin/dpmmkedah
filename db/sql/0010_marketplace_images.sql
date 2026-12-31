-- 0010_marketplace_images.sql: Optional single image per marketplace listing
ALTER TABLE marketplace_listings
  ADD COLUMN IF NOT EXISTS image_url text;

CREATE TABLE IF NOT EXISTS marketplace_listing_images (
  listing_id uuid PRIMARY KEY REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  content_type text NOT NULL,
  image_data text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
