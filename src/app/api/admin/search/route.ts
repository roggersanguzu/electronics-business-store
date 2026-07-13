import { type NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/server/auth/admin-api";
import { searchAdmin } from "@/server/queries/admin";

export async function GET(request: NextRequest) {
  const unauthorized = await authorizeAdminApi(request);
  if (unauthorized) return unauthorized;

  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) return NextResponse.json({ data: [] });

  const data = await searchAdmin(query);
  return NextResponse.json({ data });
}
