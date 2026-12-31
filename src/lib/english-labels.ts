const ENGLISH_LABELS: Record<string, string> = {
  "AHLI BIASA (INDIVIDU) - TUAN PUNYA TUNGGAL/BERSAMA":
    "Ordinary Member (Individual) - Sole/Joint Proprietorship",
  "AHLI BIASA (INDIVIDU) - PERNIAGAAN BERLESEN":
    "Ordinary Member (Individual) - Licensed Business",
  "AHLI BIASA (PROFESIONAL)": "Ordinary Member (Professional)",
  "AHLI BIASA (SYARIKAT) - MILIK KERAJAAN 100%":
    "Ordinary Member (Company) - 100% Government-Owned",
  "AHLI BIASA (SYARIKAT) - MILIK MELAYU 100%":
    "Ordinary Member (Company) - 100% Malay-Owned",
  "AHLI BIASA (KOPERASI) - MILIK MELAYU 100%":
    "Ordinary Member (Cooperative) - 100% Malay-Owned",
  "SEKTOR PERKHIDMATAN PROFESIONAL": "Professional Services",
  "SEKTOR PERDAGANGAN DAN RUNCIT": "Trade and Retail",
  "SEKTOR INFRASTRUKTUR & PEMBANGUNAN": "Infrastructure and Development",
  "SEKTOR GAYA HIDUP DAN KREATIF": "Lifestyle and Creative",
  "SEKTOR TEKNOLOGI DAN DIGITAL": "Technology and Digital",
  "SEKTOR LOGISTIK DAN MOBILITY": "Logistics and Mobility",
  "SEKTOR TENAGA": "Energy",
  "SEKTOR KOMODITI DAN AGRO": "Commodities and Agriculture",
  "SEKTOR HALAL": "Halal",
  PENGUMUMAN: "Announcement",
  ACARA: "Event",
  TAWARAN: "Offer",
  MENCARI: "Request",
};

export function englishLookupLabel(value: string): string {
  return ENGLISH_LABELS[value.trim().toLocaleUpperCase("en-US")] ?? value;
}
