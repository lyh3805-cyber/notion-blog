import { createReport, getReports } from "@/lib/notion";
import type { NextRequest } from "next/server";

function isAdmin(request: NextRequest): boolean {
  const auth = request.headers.get("authorization");
  return !!process.env.ADMIN_SECRET && auth === `Bearer ${process.env.ADMIN_SECRET}`;
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) {
    return Response.json({ error: "인증 필요" }, { status: 401 });
  }
  const reports = await getReports();
  return Response.json(reports);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { postId, postTitle, reason, reporterEmail } = body;

  if (!postId || !postTitle || !reason) {
    return Response.json({ error: "필수 항목 누락" }, { status: 400 });
  }

  await createReport({ postId, postTitle, reason, reporterEmail });
  return Response.json({ success: true }, { status: 201 });
}
