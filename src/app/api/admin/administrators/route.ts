import { hash } from "bcryptjs";
import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { requestUser } from "@/server/auth/session";
import { connectMongo } from "@/server/db/mongodb";
import { AuditLogModel } from "@/server/db/models/audit-log";
import { UserModel } from "@/server/db/models/user";
const schema=z.object({firstName:z.string().min(2),lastName:z.string().min(2),email:z.email(),phone:z.string().optional(),password:z.string().min(12),role:z.enum(["ADMIN","SUPER_ADMIN"]).default("ADMIN"),adminPermissions:z.array(z.string()).default([])});
export async function POST(request:NextRequest){const actor=await requestUser(request);if(!actor||actor.role!=="SUPER_ADMIN")return NextResponse.json({error:"FORBIDDEN"},{status:403});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"VALIDATION_ERROR",details:parsed.error.flatten()},{status:400});await connectMongo();const admin=await UserModel.create({...parsed.data,email:parsed.data.email.toLowerCase(),passwordHash:await hash(parsed.data.password,12),createdBy:actor.id});await AuditLogModel.create({actorId:actor.id,action:"ADMIN_CREATED",resourceType:"User",resourceId:String(admin._id),after:{email:admin.email,role:admin.role}});return NextResponse.json({data:{id:admin.id,email:admin.email,role:admin.role}},{status:201})}
