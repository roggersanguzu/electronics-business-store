import { hash } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { connectMongo } from "@/server/db/mongodb";
import { UserModel } from "@/server/db/models/user";
import { createSessionToken, sessionCookieName } from "@/server/auth/session";
import { rateLimit } from "@/server/integrations/redis";
import { registerSchema } from "@/server/validation/auth";
export async function POST(request:NextRequest){const ip=request.headers.get("x-forwarded-for")?.split(",")[0]||"unknown";if(!(await rateLimit(`register:${ip}`,5,3600)).allowed)return NextResponse.json({error:"RATE_LIMITED"},{status:429});const parsed=registerSchema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"VALIDATION_ERROR",details:parsed.error.flatten()},{status:400});try{await connectMongo();const user=await UserModel.create({...parsed.data,email:parsed.data.email.toLowerCase(),passwordHash:await hash(parsed.data.password,12),role:"CUSTOMER"});const token=await createSessionToken({userId:String(user._id),role:"CUSTOMER",version:user.passwordResetVersion});const response=NextResponse.json({data:{id:user.id,email:user.email,role:user.role}},{status:201});response.cookies.set(sessionCookieName,token,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:7*24*60*60});return response}catch(error){const duplicate=error instanceof Error&&error.message.includes("E11000");return NextResponse.json({error:duplicate?"ACCOUNT_EXISTS":"REGISTRATION_FAILED"},{status:duplicate?409:500})}}
