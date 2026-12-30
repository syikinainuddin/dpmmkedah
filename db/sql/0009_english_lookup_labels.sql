-- Translate the existing seeded membership and business-sector labels to English.
UPDATE membership_types
SET category = CASE fasal
  WHEN '6.2.1' THEN 'Ordinary Member (Individual) - Sole/Joint Proprietorship'
  WHEN '6.2.2' THEN 'Ordinary Member (Individual) - Licensed Business'
  WHEN '6.2.3' THEN 'Ordinary Member (Professional)'
  WHEN '6.2.4' THEN 'Ordinary Member (Company) - 100% Government-Owned'
  WHEN '6.2.5' THEN 'Ordinary Member (Company) - 100% Malay-Owned'
  WHEN '6.2.6' THEN 'Ordinary Member (Cooperative) - 100% Malay-Owned'
  ELSE category
END
WHERE fasal IN ('6.2.1', '6.2.2', '6.2.3', '6.2.4', '6.2.5', '6.2.6');

UPDATE business_sectors AS sector
SET name = translation.english_name
FROM (
  VALUES
    ('SEKTOR PERKHIDMATAN PROFESIONAL', 'PROFESSIONAL SERVICES'),
    ('SEKTOR PERDAGANGAN DAN RUNCIT', 'TRADE AND RETAIL'),
    ('SEKTOR INFRASTRUKTUR & PEMBANGUNAN', 'INFRASTRUCTURE AND DEVELOPMENT'),
    ('SEKTOR GAYA HIDUP DAN KREATIF', 'LIFESTYLE AND CREATIVE'),
    ('SEKTOR TEKNOLOGI DAN DIGITAL', 'TECHNOLOGY AND DIGITAL'),
    ('SEKTOR LOGISTIK DAN MOBILITY', 'LOGISTICS AND MOBILITY'),
    ('SEKTOR TENAGA', 'ENERGY'),
    ('SEKTOR KOMODITI DAN AGRO', 'COMMODITIES AND AGRICULTURE'),
    ('SEKTOR HALAL', 'HALAL')
) AS translation(malay_name, english_name)
WHERE sector.name = translation.malay_name
  AND NOT EXISTS (
    SELECT 1
    FROM business_sectors AS existing
    WHERE existing.name = translation.english_name
  );
