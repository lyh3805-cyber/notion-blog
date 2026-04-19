import { getReports } from "@/lib/notion";
import ReportAdminTable from "@/components/ReportAdminTable";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "신고 관리" };
export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ secret?: string }>;
}

export default async function AdminReportsPage({ searchParams }: Props) {
  const { secret } = await searchParams;

  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-gray-400">접근 권한이 없습니다.</p>
      </div>
    );
  }

  const reports = await getReports();
  const pendingCount = reports.filter((r) => r.status !== "처리완료").length;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">신고 관리</h1>
        {pendingCount > 0 && (
          <p className="mt-1 text-sm text-yellow-600">
            미처리 신고 {pendingCount}건
          </p>
        )}
      </div>

      <ReportAdminTable reports={reports} adminSecret={secret} />
    </div>
  );
}
