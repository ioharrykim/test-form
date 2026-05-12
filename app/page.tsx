import { Suspense } from "react";
import { ArrowRight, ClipboardList } from "lucide-react";
import { LeadForm } from "./lead-form";

export default function HomePage() {
  return (
    <main className="min-h-screen px-5 py-8 md:px-8 md:py-10">
      <section className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
        <div className="pt-2 lg:sticky lg:top-10">
          <div className="mb-8 inline-flex h-10 items-center gap-2 rounded-[6px] border border-[var(--line)] bg-white px-3 text-sm font-semibold text-[#314139]">
            <ClipboardList aria-hidden="true" size={18} />
            문의 접수
          </div>

          <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-normal text-[#18201c] md:text-5xl">
            매장 상담을 위한 기본 정보를 남겨주세요.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-[var(--muted)]">
            확인 후 담당자가 연락드립니다. 제출된 내용은 관리자 화면에서 바로
            확인할 수 있습니다.
          </p>

          <div className="mt-8 grid gap-3 border-l-2 border-[var(--accent)] pl-4 text-sm text-[#3d4943]">
            <div className="flex items-center gap-2">
              <ArrowRight aria-hidden="true" size={16} />
              <span>업체 정보</span>
            </div>
            <div className="flex items-center gap-2">
              <ArrowRight aria-hidden="true" size={16} />
              <span>상담 지역</span>
            </div>
            <div className="flex items-center gap-2">
              <ArrowRight aria-hidden="true" size={16} />
              <span>문의 내용</span>
            </div>
          </div>
        </div>

        <div>
          <Suspense
            fallback={
              <div className="h-[610px] rounded-[8px] border border-[var(--line)] bg-white" />
            }
          >
            <LeadForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
