import { NextRequest,NextResponse } from "next/server";
import { authorizeAdminApi } from "@/server/auth/admin-api";
import { getAdminSummary } from "@/server/queries/admin";
export async function GET(request:NextRequest){const unauthorized=await authorizeAdminApi(request);if(unauthorized)return unauthorized;return NextResponse.json({data:await getAdminSummary()})}
