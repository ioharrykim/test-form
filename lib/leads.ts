export const utmKeys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export type UtmKey = (typeof utmKeys)[number];

export type LeadPayload = {
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  region: string;
  storeCount: string;
  message: string;
  sourceUrl: string;
} & Record<UtmKey, string>;

export type LeadRow = {
  id: string;
  created_at: string;
  company_name: string | null;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  region: string | null;
  store_count: string | null;
  message: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  source_url: string | null;
  user_agent: string | null;
  status: string | null;
};

export type LeadInsert = Omit<LeadRow, "id" | "created_at">;
