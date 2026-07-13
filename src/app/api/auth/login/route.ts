import { compare } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, sessionCookieName } from "@/server/auth/session";
import { connectMongo } from "@/server/db/mongodb";
import { UserModel } from "@/server/db/models/user";
import { rateLimit } from "@/server/integrations/redis";
import { loginSchema } from "@/server/validation/auth";
export async function POST(request:NextRequest){const ip=request.headers.get("x-forwarded-for")?.split(",")[0]||"unknown";if(!(await rateLimit(`login:${ip}`,8,900)).allowed)return NextResponse.json({error:"RATE_LIMITED"},{status:429});const parsed=loginSchema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"INVALID_CREDENTIALS"},{status:401});await connectMongo();const user=await UserModel.findOne({email:parsed.data.email.toLowerCase()}).select("+passwordHash");if(!user||user.status!=="ACTIVE"||!(await compare(parsed.data.password,user.passwordHash)))return NextResponse.json({error:"INVALID_CREDENTIALS"},{status:401});user.lastLoginAt=new Date();await user.save();const token=await createSessionToken({userId:String(user._id),role:user.role as "CUSTOMER"|"ADMIN"|"SUPER_ADMIN",version:user.passwordResetVersion});const response=NextResponse.json({data:{id:user.id,email:user.email,role:user.role}});response.cookies.set(sessionCookieName,token,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:7*24*60*60});return response}
