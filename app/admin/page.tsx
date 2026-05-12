import { cookies } from "next/headers";
import { Lock, LogOut, Mail, MapPin, Phone } from "lucide-react";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/admin-auth";
import type { LeadRow } from "@/lib/leads";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  error?: string;
}>;

function formatDate(value: string | null) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function LoginView({ hasError }: { hasError: boolean }) {
  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <form
        action="/api/admin/login"
        method="post"
        className="w-full max-w-sm rounded-[8px] border border-[var(--line)] bg-white p-6 shadow-sm"
      >
        <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-[6px] bg-[var(--accent-soft)] text-[var(--accent-strong)]">
          <Lock aria-hidden="true" size={21} />
        </div>

        <h1 className="text-2xl font-semibold text-[#18201c]">관리자 로그인</h1>

        <label className="mt-6 grid gap-2 text-sm font-medium text-[#2f3934]">
          비밀번호
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="h-11 rounded-[6px] border border-[var(--line)] bg-white px-3 text-base outline-none transition focus:border-[var(--accent)] focus:ring-3 focus:ring-[#bde8d9]"
          />
        </label>

        {hasError && (
          <p className="mt-3 text-sm font-medium text-[#a6382f]">
            비밀번호가 올바르지 않습니다.
          </p>
        )}

        <button
          type="submit"
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--accent)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--accent-strong)]"
        >
          <Lock aria-hidden="true" size={17} />
          로그인
        </button>
      </form>
    </main>
  );
}

function EmptyView() {
  return (
    <div className="rounded-[8px] border border-dashed border-[var(--line)] bg-white p-8 text-center text-sm text-[var(--muted)]">
      아직 접수된 문의가 없습니다.
    </div>
  );
}

function LeadTable({ leads }: { leads: LeadRow[] }) {
  return (
    <div className="overflow-x-auto rounded-[8px] border border-[var(--line)] bg-white shadow-sm">
      <table className="w-full min-w-[980px] border-collapse text-left text-sm">
        <thead className="bg-[#eef3ef] text-xs uppercase tracking-normal text-[#51625a]">
          <tr>
            <th className="px-4 py-3 font-semibold">접수일</th>
            <th className="px-4 py-3 font-semibold">업체</th>
            <th className="px-4 py-3 font-semibold">담당자</th>
            <th className="px-4 py-3 font-semibold">연락처</th>
            <th className="px-4 py-3 font-semibold">지역</th>
            <th className="px-4 py-3 font-semibold">매장 수</th>
            <th className="px-4 py-3 font-semibold">UTM</th>
            <th className="px-4 py-3 font-semibold">상태</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--line)]">
          {leads.map((lead) => (
            <tr key={lead.id} className="align-top">
              <td className="px-4 py-4 whitespace-nowrap text-[#3d4943]">
                {formatDate(lead.created_at)}
              </td>
              <td className="px-4 py-4">
                <div className="font-semibold text-[#18201c]">
                  {lead.company_name || "-"}
                </div>
                {lead.message && (
                  <div className="mt-1 max-w-64 truncate text-xs text-[var(--muted)]">
                    {lead.message}
                  </div>
                )}
              </td>
              <td className="px-4 py-4 text-[#3d4943]">
                {lead.contact_name || "-"}
              </td>
              <td className="px-4 py-4">
                <div className="grid gap-1 text-[#3d4943]">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone aria-hidden="true" size={14} />
                    {lead.phone || "-"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail aria-hidden="true" size={14} />
                    {lead.email || "-"}
                  </span>
                </div>
              </td>
              <td className="px-4 py-4 text-[#3d4943]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin aria-hidden="true" size={14} />
                  {lead.region || "-"}
                </span>
              </td>
              <td className="px-4 py-4 text-[#3d4943]">
                {lead.store_count || "-"}
              </td>
              <td className="px-4 py-4 text-xs text-[var(--muted)]">
                <div>source: {lead.utm_source || "-"}</div>
                <div>campaign: {lead.utm_campaign || "-"}</div>
              </td>
              <td className="px-4 py-4">
                <span className="inline-flex rounded-[6px] bg-[var(--amber-soft)] px-2.5 py-1 text-xs font-semibold text-[#725018]">
                  {lead.status || "new"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const isAuthenticated = verifyAdminSessionToken(token);
  const resolvedSearchParams = await searchParams;

  if (!isAuthenticated) {
    return <LoginView hasError={resolvedSearchParams.error === "1"} />;
  }

  const { data, error } = await getSupabaseAdminClient()
    .from("leads")
    .select(
      "id, created_at, company_name, contact_name, phone, email, region, store_count, message, utm_source, utm_medium, utm_campaign, utm_content, utm_term, source_url, user_agent, status",
    )
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<LeadRow[]>();

  const leads = data || [];

  return (
    <main className="min-h-screen px-5 py-8 md:px-8 md:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 border-b border-[var(--line)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[var(--accent-strong)]">
              관리자
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-[#18201c]">
              문의 대시보드
            </h1>
          </div>

          <form action="/api/admin/logout" method="post">
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[6px] border border-[var(--line)] bg-white px-4 text-sm font-semibold text-[#314139] transition hover:border-[#b8c4be]"
            >
              <LogOut aria-hidden="true" size={16} />
              로그아웃
            </button>
          </form>
        </header>

        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-[8px] border border-[var(--line)] bg-white p-4">
            <div className="text-sm text-[var(--muted)]">총 문의</div>
            <div className="mt-2 text-2xl font-semibold">{leads.length}</div>
          </div>
          <div className="rounded-[8px] border border-[var(--line)] bg-white p-4">
            <div className="text-sm text-[var(--muted)]">신규</div>
            <div className="mt-2 text-2xl font-semibold">
              {leads.filter((lead) => lead.status === "new").length}
            </div>
          </div>
          <div className="rounded-[8px] border border-[var(--line)] bg-white p-4">
            <div className="text-sm text-[var(--muted)]">최근 접수</div>
            <div className="mt-2 text-lg font-semibold">
              {leads[0] ? formatDate(leads[0].created_at) : "-"}
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-[8px] border border-[#edc1bd] bg-[var(--rose-soft)] p-4 text-sm font-medium text-[#853027]">
            Supabase 데이터를 불러오지 못했습니다.
          </div>
        )}

        {leads.length > 0 ? <LeadTable leads={leads} /> : <EmptyView />}
      </div>
    </main>
  );
}
