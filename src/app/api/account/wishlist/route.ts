import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { requestUser } from "@/server/auth/session";
import { connectMongo } from "@/server/db/mongodb";
import { WishlistModel } from "@/server/db/models/wishlist";
import { getWishlistProducts } from "@/server/queries/account";
const schema=z.object({productId:z.string().min(1),saved:z.boolean().default(true)});
export async function GET(request:NextRequest){const user=await requestUser(request);if(!user)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});return NextResponse.json({data:await getWishlistProducts(user.id)})}
export async function PUT(request:NextRequest){const user=await requestUser(request);if(!user)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"VALIDATION_ERROR"},{status:400});await connectMongo();const operation=parsed.data.saved?{$addToSet:{productIds:parsed.data.productId}}:{$pull:{productIds:parsed.data.productId}};const wishlist=await WishlistModel.findOneAndUpdate({userId:user.id},operation,{returnDocument:"after",upsert:true,runValidators:true});return NextResponse.json({data:wishlist})}
