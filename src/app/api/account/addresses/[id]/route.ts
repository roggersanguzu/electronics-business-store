import { NextRequest,NextResponse } from "next/server";
import { requestUser } from "@/server/auth/session";
import { connectMongo } from "@/server/db/mongodb";
import { UserModel } from "@/server/db/models/user";
export async function DELETE(request:NextRequest,{params}:{params:Promise<{id:string}>}){const user=await requestUser(request);if(!user)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});const {id}=await params;await connectMongo();const result=await UserModel.updateOne({_id:user.id},{$pull:{addresses:{_id:id}}});return NextResponse.json({success:result.modifiedCount===1})}
