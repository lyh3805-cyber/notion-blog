"use client";

import { useState } from "react";
import { Flag, X } from "lucide-react";
import { REPORT_REASONS } from "@/lib/notion";

interface Props {
  postId: string;
  postTitle: string;
}

export default function ReportButton({ postId, postTitle }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  function handleClose() {
    setOpen(false);
    setDone(false);
    setReason("");
    setEmail("");
    setError("");
  }

  async function submit() {
    if (!reason) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, postTitle, reason, reporterEmail: email || undefined }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setError("신고 접수 중 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 transition-colors"
      >
        <Flag className="h-4 w-4" />
        신고하기
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {done ? "신고 접수 완료" : "게시글 신고"}
              </h2>
              <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {done ? (
              <>
                <p className="mb-6 text-sm text-gray-500">
                  신고가 정상적으로 접수되었습니다. 검토 후 조치하겠습니다.
                </p>
                <button
                  onClick={handleClose}
                  className="w-full rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium hover:bg-gray-200"
                >
                  닫기
                </button>
              </>
            ) : (
              <>
                <div className="mb-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    신고 사유 <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-col gap-2">
                    {REPORT_REASONS.map((r) => (
                      <label key={r} className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700">
                        <input
                          type="radio"
                          name="reason"
                          value={r}
                          checked={reason === r}
                          onChange={(e) => setReason(e.target.value)}
                          className="accent-blue-600"
                        />
                        {r}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mb-5">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    이메일 <span className="text-gray-400">(선택 · 답변 수신용)</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@email.com"
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {error && (
                  <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={handleClose}
                    className="flex-1 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium hover:bg-gray-200"
                  >
                    취소
                  </button>
                  <button
                    onClick={submit}
                    disabled={!reason || submitting}
                    className="flex-1 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
                  >
                    {submitting ? "제출 중..." : "신고 제출"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
