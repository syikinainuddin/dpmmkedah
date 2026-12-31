import { getSql } from "@/db";

export interface DirectoryFilters {
  q?: string;
  sector?: string;
  businessType?: string;
  location?: string;
}

export interface DirectoryMember {
  id: string;
  fullName: string;
  companyName: string | null;
  email: string;
  phone: string | null;
  mailingAddress: string | null;
  sectorName: string | null;
  businessTypeName: string | null;
}

export async function searchMemberDirectory(filters: DirectoryFilters = {}): Promise<DirectoryMember[]> {
  const sql = getSql();
  const query = filters.q?.trim().slice(0, 100) || null;
  const sector = filters.sector?.trim().slice(0, 100) || null;
  const businessType = filters.businessType?.trim().slice(0, 100) || null;
  const location = filters.location?.trim().slice(0, 100) || null;

  const rows = await sql(
    `SELECT m.id::text AS id,
            m.full_name,
            m.company_name,
            m.email,
            m.phone,
            m.mailing_address,
            s.name AS sector_name,
            bt.name AS business_type_name
       FROM members m
       LEFT JOIN business_sectors s ON s.id = m.business_sector_id
       LEFT JOIN business_types bt ON bt.id = m.business_type_id
      WHERE m.deleted_at IS NULL
        AND m.status = 'active'
        AND ($1::text IS NULL OR (
          m.full_name ILIKE '%' || $1 || '%' ESCAPE '\\'
          OR COALESCE(m.company_name, '') ILIKE '%' || $1 || '%' ESCAPE '\\'
          OR m.email ILIKE '%' || $1 || '%' ESCAPE '\\'
          OR COALESCE(m.phone, '') ILIKE '%' || $1 || '%' ESCAPE '\\'
        ))
        AND ($2::text IS NULL OR COALESCE(s.name, '') ILIKE '%' || $2 || '%' ESCAPE '\\')
        AND ($3::text IS NULL OR COALESCE(bt.name, '') ILIKE '%' || $3 || '%' ESCAPE '\\')
        AND ($4::text IS NULL OR (
          COALESCE(m.mailing_address, '') ILIKE '%' || $4 || '%' ESCAPE '\\'
          OR COALESCE(m.registered_address, '') ILIKE '%' || $4 || '%' ESCAPE '\\'
        ))
      ORDER BY LOWER(COALESCE(m.company_name, m.full_name)), LOWER(m.full_name)
      LIMIT 250`,
    [query, sector, businessType, location],
  );

  return rows.map((row) => ({
    id: String(row.id),
    fullName: String(row.full_name),
    companyName: row.company_name ? String(row.company_name) : null,
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    mailingAddress: row.mailing_address ? String(row.mailing_address) : null,
    sectorName: row.sector_name ? String(row.sector_name) : null,
    businessTypeName: row.business_type_name ? String(row.business_type_name) : null,
  }));
}
