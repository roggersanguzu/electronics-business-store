import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { requestUser } from "@/server/auth/session";
import { connectMongo } from "@/server/db/mongodb";
import { UserModel } from "@/server/db/models/user";
const schema=z.object({label:z.string().min(1).max(50),recipient:z.string().min(2).max(120),phone:z.string().min(9).max(20),line1:z.string().min(3).max(200),line2:z.string().max(200).optional(),city:z.string().min(2).max(100),district:z.string().max(100).optional(),country:z.string().max(100).default("Uganda"),isDefault:z.boolean().default(false)});
export async function GET(request:NextRequest){const user=await requestUser(request);if(!user)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});await connectMongo();const account=await UserModel.findById(user.id).select("addresses").lean();return NextResponse.json({data:account?.addresses??[]})}
export async function POST(request:NextRequest){const user=await requestUser(request);if(!user)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"VALIDATION_ERROR",details:parsed.error.flatten()},{status:400});await connectMongo();if(parsed.data.isDefault)await UserModel.updateOne({_id:user.id},{$set:{"addresses.$[].isDefault":false}});const account=await UserModel.findByIdAndUpdate(user.id,{$push:{addresses:parsed.data}},{returnDocument:"after",runValidators:true}).select("addresses");return NextResponse.json({data:account?.addresses.at(-1)},{status:201})}
