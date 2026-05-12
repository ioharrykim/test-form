import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "문의 접수 MVP",
  description: "랜딩페이지 문의 폼과 관리자 대시보드 MVP",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
