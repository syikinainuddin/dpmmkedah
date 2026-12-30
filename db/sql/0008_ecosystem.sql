-- 0008_ecosystem.sql: Directory, E-Brochure, Bulletin & B2B Marketplace
-- Run against Neon branch br-blue-lab-bsz9bqmy (already applied)

ALTER TABLE members
  ADD COLUMN IF NOT EXISTS ssm_verified boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ssm_verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS sector text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS state text DEFAULT 'Kedah',
  ADD COLUMN IF NOT EXISTS company_description text,
  ADD COLUMN IF NOT EXISTS company_logo_url text,
  ADD COLUMN IF NOT EXISTS website_url text,
  ADD COLUMN IF NOT EXISTS profile_completion_pct integer NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS bulletin_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL,
  category text NOT NULL CHECK (category IN ('PENGUMUMAN', 'ACARA')),
  title text NOT NULL,
  body text NOT NULL,
  event_date timestamptz,
  event_location text,
  is_pinned boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'PUBLISHED' CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bulletin_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES bulletin_posts(id) ON DELETE CASCADE,
  member_id uuid NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS marketplace_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL,
  listing_type text NOT NULL CHECK (listing_type IN ('TAWARAN', 'MENCARI')),
  title text NOT NULL,
  category text NOT NULL,
  price_rm numeric(12, 2),
  location text,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLOSED', 'REMOVED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS marketplace_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  sender_member_id uuid NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bulletin_posts_cat ON bulletin_posts(category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_marketplace_type_status ON marketplace_listings(listing_type, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_members_sector_city ON members(sector, city);
