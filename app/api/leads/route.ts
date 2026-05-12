import { NextRequest, NextResponse } from "next/server";
import type { LeadInsert, LeadPayload, LeadRow } from "@/lib/leads";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type ValidationResult =
  | { ok: true; value: LeadPayload }
  | { ok: false; message: string };

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function validateBody(body: unknown, request: NextRequest): ValidationResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, message: "요청 형식이 올바르지 않습니다." };
  }

  const source = body as Record<string, unknown>;
  const email = text(source.email);

  const payload: LeadPayload = {
    companyName: text(source.companyName),
    contactName: text(source.contactName),
    phone: text(source.phone),
    email,
    region: text(source.region),
    storeCount: text(source.storeCount),
    message: text(source.message),
    sourceUrl: text(source.sourceUrl) || request.headers.get("referer") || "",
    utm_source: text(source.utm_source),
    utm_medium: text(source.utm_medium),
    utm_campaign: text(source.utm_campaign),
    utm_content: text(source.utm_content),
    utm_term: text(source.utm_term),
  };

  if (!payload.companyName) {
    return { ok: false, message: "업체명을 입력해주세요." };
  }

  if (!payload.contactName) {
    return { ok: false, message: "담당자명을 입력해주세요." };
  }

  if (!payload.phone) {
    return { ok: false, message: "연락처를 입력해주세요." };
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "이메일을 올바르게 입력해주세요." };
  }

  return { ok: true, value: payload };
}

function toInsertRow(payload: LeadPayload, userAgent: string): LeadInsert {
  return {
    company_name: payload.companyName,
    contact_name: payload.contactName,
    phone: payload.phone,
    email: payload.email,
    region: payload.region,
    store_count: payload.storeCount,
    message: payload.message,
    utm_source: payload.utm_source,
    utm_medium: payload.utm_medium,
    utm_campaign: payload.utm_campaign,
    utm_content: payload.utm_content,
    utm_term: payload.utm_term,
    source_url: payload.sourceUrl,
    user_agent: userAgent,
    status: "new",
  };
}

async function postToGoogleSheets(row: LeadRow) {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

  if (!webhookUrl) {
    return;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(row),
    });

    if (!response.ok) {
      console.warn(
        `Google Sheets webhook failed: ${response.status} ${response.statusText}`,
      );
    }
  } catch (error) {
    console.warn("Google Sheets webhook failed:", error);
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "JSON 요청만 처리할 수 있습니다." },
      { status: 400 },
    );
  }

  const validation = validateBody(body, request);

  if (!validation.ok) {
    return NextResponse.json({ message: validation.message }, { status: 400 });
  }

  const insertRow = toInsertRow(
    validation.value,
    request.headers.get("user-agent") || "",
  );

  const { data, error } = await getSupabaseAdminClient()
    .from("leads")
    .insert(insertRow)
    .select(
      "id, created_at, company_name, contact_name, phone, email, region, store_count, message, utm_source, utm_medium, utm_campaign, utm_content, utm_term, source_url, user_agent, status",
    )
    .single<LeadRow>();

  if (error || !data) {
    console.error("Supabase lead insert failed:", error);
    return NextResponse.json(
      { message: "문의 저장 중 오류가 발생했습니다." },
      { status: 500 },
    );
  }

  await postToGoogleSheets(data);

  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}
