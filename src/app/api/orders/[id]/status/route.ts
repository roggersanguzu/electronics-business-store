import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { authorizeAdminApi } from "@/server/auth/admin-api";
import { transitionOrder } from "@/server/services/order-service";
const schema=z.object({status:z.enum(["confirmed","processing","shipped","delivered","cancelled"]),actorId:z.string().optional()});
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){const unauthorized=await authorizeAdminApi(request);if(unauthorized)return unauthorized;const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"VALIDATION_ERROR",details:parsed.error.flatten()},{status:400});try{const {id}=await params;return NextResponse.json({data:await transitionOrder(id,parsed.data.status,parsed.data.actorId)})}catch(error){return NextResponse.json({error:"ORDER_UPDATE_FAILED",message:error instanceof Error?error.message:"Unable to update order"},{status:409})}}
