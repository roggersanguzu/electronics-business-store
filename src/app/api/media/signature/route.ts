import { NextRequest,NextResponse } from "next/server";
import { authorizeAdminApi } from "@/server/auth/admin-api";
import { createUploadSignature } from "@/server/integrations/cloudinary";
export async function POST(request:NextRequest){const unauthorized=await authorizeAdminApi(request);if(unauthorized)return unauthorized;const body=await request.json().catch(()=>({}));try{return NextResponse.json({data:createUploadSignature(typeof body.folder==="string"?body.folder:undefined)})}catch(error){return NextResponse.json({error:"CLOUDINARY_NOT_CONFIGURED",message:error instanceof Error?error.message:"Unable to sign upload"},{status:503})}}
