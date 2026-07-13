import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectMongo } from "@/server/db/mongodb";
import { ContactMessageModel } from "@/server/db/models/contact-message";
import { rateLimit } from "@/server/integrations/redis";
const schema=z.object({name:z.string().min(2).max(120),phone:z.string().max(30).optional(),email:z.email(),topic:z.string().min(2).max(120),message:z.string().min(10).max(5000)});
export async function POST(request:NextRequest){const ip=request.headers.get("x-forwarded-for")?.split(",")[0]||"unknown";const limit=await rateLimit(`contact:${ip}`,5,3600);if(!limit.allowed)return NextResponse.json({error:"RATE_LIMITED"},{status:429});const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"VALIDATION_ERROR",details:parsed.error.flatten()},{status:400});await connectMongo();const message=await ContactMessageModel.create(parsed.data);return NextResponse.json({data:{id:message.id,status:message.status}},{status:201})}
