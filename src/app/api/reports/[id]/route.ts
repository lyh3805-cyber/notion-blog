import { updateReport } from "@/lib/notion";
import type { NextRequest } from "next/server";

function isAdmin(request: NextRequest): boolean {
  const auth = request.headers.get("authorization");
  return !!process.env.ADMIN_SECRET && auth === `Bearer ${process.env.ADMIN_SECRET}`;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAdmin(request)) {
    return Response.json({ error: "인증 필요" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { status, adminNote } = body;

  if (!status) {
    return Response.json({ error: "상태값 필요" }, { status: 400 });
  }

  await updateReport(id, { status, adminNote });
  return Response.json({ success: true });
}
