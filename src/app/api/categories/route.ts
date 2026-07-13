import { NextRequest,NextResponse } from "next/server";
import { authorizeAdminApi } from "@/server/auth/admin-api";
import { connectMongo } from "@/server/db/mongodb";
import { CategoryModel } from "@/server/db/models/category";
import { invalidateCache } from "@/server/integrations/redis";
import { listCategories } from "@/server/queries/catalog";
import { categoryInputSchema } from "@/server/validation/catalog";
export async function GET(){try{return NextResponse.json({data:await listCategories()})}catch(error){return NextResponse.json({error:"DATABASE_ERROR",message:error instanceof Error?error.message:"Unable to load categories"},{status:503})}}
export async function POST(request:NextRequest){const unauthorized=await authorizeAdminApi(request);if(unauthorized)return unauthorized;const parsed=categoryInputSchema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"VALIDATION_ERROR",details:parsed.error.flatten()},{status:400});try{await connectMongo();const category=await CategoryModel.create(parsed.data);await invalidateCache("categories");return NextResponse.json({data:category},{status:201})}catch(error){return NextResponse.json({error:"DATABASE_ERROR",message:error instanceof Error?error.message:"Unable to create category"},{status:500})}}
