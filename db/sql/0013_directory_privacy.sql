-- 0013_directory_privacy.sql: Members choose which contact details the directory shows
ALTER TABLE members
  ADD COLUMN IF NOT EXISTS directory_show_email   boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS directory_show_phone   boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS directory_show_address boolean NOT NULL DEFAULT true;
