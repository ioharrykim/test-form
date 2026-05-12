"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { utmKeys } from "@/lib/leads";

type SubmitState = "idle" | "submitting" | "success" | "error";

function formValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function LeadForm() {
  const searchParams = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const utmValues = useMemo(() => {
    return Object.fromEntries(
      utmKeys.map((key) => [key, searchParams.get(key) || ""]),
    );
  }, [searchParams]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    setSubmitState("submitting");
    setErrorMessage("");

    const payload = {
      companyName: formValue(formData, "companyName"),
      contactName: formValue(formData, "contactName"),
      phone: formValue(formData, "phone"),
      email: formValue(formData, "email"),
      region: formValue(formData, "region"),
      storeCount: formValue(formData, "storeCount"),
      message: formValue(formData, "message"),
      sourceUrl: window.location.href,
      ...utmValues,
    };

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        setSubmitState("error");
        setErrorMessage(data?.message || "문의 접수 중 오류가 발생했습니다.");
        return;
      }

      formRef.current?.reset();
      setSubmitState("success");
    } catch {
      setSubmitState("error");
      setErrorMessage("네트워크 상태를 확인한 뒤 다시 시도해주세요.");
    }
  }

  const isSubmitting = submitState === "submitting";

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="rounded-[8px] border border-[var(--line)] bg-[var(--panel)] p-5 shadow-sm md:p-6"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium text-[#2f3934]">
          업체명
          <input
            name="companyName"
            required
            autoComplete="organization"
            className="h-11 rounded-[6px] border border-[var(--line)] bg-white px-3 text-base outline-none transition focus:border-[var(--accent)] focus:ring-3 focus:ring-[#bde8d9]"
          />
        </label>

        <label className="grid gap-2 text-sm font-medium text-[#2f3934]">
          담당자명
          <input
            name="contactName"
            required
            autoComplete="name"
            className="h-11 rounded-[6px] border border-[var(--line)] bg-white px-3 text-base outline-none transition focus:border-[var(--accent)] focus:ring-3 focus:ring-[#bde8d9]"
          />
        </label>

        <label className="grid gap-2 text-sm font-medium text-[#2f3934]">
          연락처
          <input
            name="phone"
            required
            autoComplete="tel"
            inputMode="tel"
            className="h-11 rounded-[6px] border border-[var(--line)] bg-white px-3 text-base outline-none transition focus:border-[var(--accent)] focus:ring-3 focus:ring-[#bde8d9]"
          />
        </label>

        <label className="grid gap-2 text-sm font-medium text-[#2f3934]">
          이메일
          <input
            name="email"
            required
            type="email"
            autoComplete="email"
            className="h-11 rounded-[6px] border border-[var(--line)] bg-white px-3 text-base outline-none transition focus:border-[var(--accent)] focus:ring-3 focus:ring-[#bde8d9]"
          />
        </label>

        <label className="grid gap-2 text-sm font-medium text-[#2f3934]">
          지역
          <input
            name="region"
            autoComplete="address-level1"
            className="h-11 rounded-[6px] border border-[var(--line)] bg-white px-3 text-base outline-none transition focus:border-[var(--accent)] focus:ring-3 focus:ring-[#bde8d9]"
          />
        </label>

        <label className="grid gap-2 text-sm font-medium text-[#2f3934]">
          매장 수
          <input
            name="storeCount"
            inputMode="numeric"
            className="h-11 rounded-[6px] border border-[var(--line)] bg-white px-3 text-base outline-none transition focus:border-[var(--accent)] focus:ring-3 focus:ring-[#bde8d9]"
          />
        </label>
      </div>

      <label className="mt-4 grid gap-2 text-sm font-medium text-[#2f3934]">
        문의 내용
        <textarea
          name="message"
          rows={5}
          className="min-h-32 resize-y rounded-[6px] border border-[var(--line)] bg-white px-3 py-3 text-base outline-none transition focus:border-[var(--accent)] focus:ring-3 focus:ring-[#bde8d9]"
        />
      </label>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          role="status"
          className="min-h-6 text-sm font-medium"
          aria-live="polite"
        >
          {submitState === "success" && (
            <span className="text-[var(--accent-strong)]">
              문의가 접수되었습니다.
            </span>
          )}
          {submitState === "error" && (
            <span className="text-[#a6382f]">{errorMessage}</span>
          )}
        </p>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[6px] bg-[var(--accent)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send aria-hidden="true" size={17} />
          {isSubmitting ? "제출 중" : "문의 보내기"}
        </button>
      </div>
    </form>
  );
}
