"use client";

import { useState } from "react";
import type { Report } from "@/lib/notion";

interface Props {
  reports: Report[];
  adminSecret: string;
}

export default function ReportAdminTable({ reports: initial, adminSecret }: Props) {
  const [reports, setReports] = useState(initial);
  const [processing, setProcessing] = useState<string | null>(null);

  async function markDone(id: string) {
    setProcessing(id);
    const res = await fetch(`/api/reports/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminSecret}`,
      },
      body: JSON.stringify({ status: "처리완료" }),
    });
    if (res.ok) {
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: "처리완료" } : r)),
      );
    }
    setProcessing(null);
  }

  const pending = reports.filter((r) => r.status !== "처리완료");
  const done = reports.filter((r) => r.status === "처리완료");

  if (reports.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-gray-400">
        신고된 게시글이 없습니다.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {pending.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wide">
            미처리 ({pending.length})
          </h2>
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
            {pending.map((report) => (
              <ReportRow
                key={report.id}
                report={report}
                onDone={() => markDone(report.id)}
                loading={processing === report.id}
              />
            ))}
          </ul>
        </section>
      )}

      {done.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold text-gray-400 uppercase tracking-wide">
            처리완료 ({done.length})
          </h2>
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white opacity-60">
            {done.map((report) => (
              <ReportRow key={report.id} report={report} done />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ReportRow({
  report,
  onDone,
  loading,
  done,
}: {
  report: Report;
  onDone?: () => void;
  loading?: boolean;
  done?: boolean;
}) {
  return (
    <li className="flex items-center justify-between gap-4 px-5 py-4">
      <div className="min-w-0">
        <a
          href={`/posts/${report.postId.replace(/-/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block truncate font-medium text-gray-900 hover:text-blue-600 hover:underline"
        >
          {report.postTitle || "제목 없음"}
        </a>
        <p className="mt-0.5 text-sm text-gray-500">
          사유: {report.reason}
          {report.reporterEmail && (
            <span className="ml-3 text-gray-400">{report.reporterEmail}</span>
          )}
          <span className="ml-3 text-gray-300">
            {new Date(report.reportedAt).toLocaleDateString("ko-KR")}
          </span>
        </p>
      </div>

      {done ? (
        <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
          처리완료
        </span>
      ) : (
        <button
          onClick={onDone}
          disabled={loading}
          className="shrink-0 rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "처리 중..." : "처리완료"}
        </button>
      )}
    </li>
  );
}
