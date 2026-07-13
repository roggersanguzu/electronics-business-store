import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeAdminApi } from "@/server/auth/admin-api";
import { requestUser } from "@/server/auth/session";
import { connectMongo } from "@/server/db/mongodb";
import { AuditLogModel } from "@/server/db/models/audit-log";
import { InventoryMovementModel } from "@/server/db/models/inventory-movement";
import { ProductModel } from "@/server/db/models/product";

const schema=z.object({productId:z.string().min(1),quantity:z.number().int().refine((value)=>value!==0),note:z.string().trim().min(3).max(300),reference:z.string().trim().max(80).optional()});

export async function POST(request:NextRequest){const unauthorized=await authorizeAdminApi(request);if(unauthorized)return unauthorized;const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"VALIDATION_ERROR",details:parsed.error.flatten()},{status:400});await connectMongo();const actor=await requestUser(request);const quantity=Math.abs(parsed.data.quantity);const query=parsed.data.quantity<0?{_id:parsed.data.productId,$expr:{$gte:[{$subtract:["$stockOnHand","$stockReserved"]},quantity]}}:{_id:parsed.data.productId};const product=await ProductModel.findOneAndUpdate(query,{$inc:{stockOnHand:parsed.data.quantity}},{returnDocument:"after",runValidators:true});if(!product)return NextResponse.json({error:"INSUFFICIENT_STOCK_OR_PRODUCT_NOT_FOUND"},{status:409});const movement=await InventoryMovementModel.create({productId:product._id,type:"ADJUSTMENT",quantity:parsed.data.quantity,balanceAfter:product.stockOnHand-product.stockReserved,reference:parsed.data.reference,note:parsed.data.note,actorId:actor?.id});await AuditLogModel.create({actorId:actor?.id,action:"INVENTORY_ADJUSTED",resourceType:"Product",resourceId:String(product._id),after:{quantity:parsed.data.quantity,balance:product.stockOnHand},success:true});return NextResponse.json({data:movement},{status:201})}
