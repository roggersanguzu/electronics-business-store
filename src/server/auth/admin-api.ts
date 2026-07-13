import { NextRequest, NextResponse } from "next/server";
import { env } from "@/server/config/env";
import { requestUser } from "@/server/auth/session";

export async function authorizeAdminApi(request: NextRequest) {
  const expected = env("INTERNAL_ADMIN_API_KEY");
  const received = request.headers.get("x-admin-api-key");
  if (expected && received === expected) return null;
  const user = await requestUser(request);
  if (user && ["ADMIN", "SUPER_ADMIN"].includes(user.role)) return null;
  return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
}
