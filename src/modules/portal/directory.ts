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
  email: string | null;
  phone: string | null;
  websiteUrl: string | null;
  mailingAddress: string | null;
  sectorName: string | null;
  businessTypeName: string | null;
}

/**
 * Contact details a member has hidden are neither returned nor searchable, so a search cannot
 * confirm them. `includeHidden` is for the staff directory only.
 */
export async function searchMemberDirectory(
  filters: DirectoryFilters = {},
  { includeHidden = false }: { includeHidden?: boolean } = {},
): Promise<DirectoryMember[]> {
  const sql = getSql();
  const query = filters.q?.trim().slice(0, 100) || null;
  const sector = filters.sector?.trim().slice(0, 100) || null;
  const businessType = filters.businessType?.trim().slice(0, 100) || null;
  const location = filters.location?.trim().slice(0, 100) || null;

  const rows = await sql(
    `SELECT id::text AS id, full_name, company_name, email, phone, website_url, mailing_address,
            sector_name, business_type_name
       FROM (
         SELECT m.id,
                m.full_name,
                m.company_name,
                CASE WHEN $5 OR m.directory_show_email THEN m.email::text END AS email,
                CASE WHEN $5 OR m.directory_show_phone THEN m.phone END AS phone,
                m.website_url,
                CASE WHEN $5 OR m.directory_show_address THEN m.mailing_address END AS mailing_address,
                CASE WHEN $5 OR m.directory_show_address THEN m.registered_address END AS registered_address,
                s.name AS sector_name,
                bt.name AS business_type_name
           FROM members m
           LEFT JOIN business_sectors s ON s.id = m.business_sector_id
           LEFT JOIN business_types bt ON bt.id = m.business_type_id
          WHERE m.deleted_at IS NULL
            AND m.status = 'active'
       ) d
      WHERE ($1::text IS NULL OR (
          full_name ILIKE '%' || $1 || '%'
          OR COALESCE(company_name, '') ILIKE '%' || $1 || '%'
          OR COALESCE(email, '') ILIKE '%' || $1 || '%'
          OR COALESCE(phone, '') ILIKE '%' || $1 || '%'
        ))
        AND ($2::text IS NULL OR COALESCE(sector_name, '') ILIKE '%' || $2 || '%')
        AND ($3::text IS NULL OR COALESCE(business_type_name, '') ILIKE '%' || $3 || '%')
        AND ($4::text IS NULL OR (
          COALESCE(mailing_address, '') ILIKE '%' || $4 || '%'
          OR COALESCE(registered_address, '') ILIKE '%' || $4 || '%'
        ))
      ORDER BY LOWER(COALESCE(company_name, full_name)), LOWER(full_name)
      LIMIT 250`,
    [query, sector, businessType, location, includeHidden],
  );

  return rows.map((row) => ({
    id: String(row.id),
    fullName: String(row.full_name),
    companyName: row.company_name ? String(row.company_name) : null,
    email: row.email ? String(row.email) : null,
    phone: row.phone ? String(row.phone) : null,
    websiteUrl: row.website_url ? String(row.website_url) : null,
    mailingAddress: row.mailing_address ? String(row.mailing_address) : null,
    sectorName: row.sector_name ? String(row.sector_name) : null,
    businessTypeName: row.business_type_name ? String(row.business_type_name) : null,
  }));
}
