import { NextResponse } from "next/server";
export async function POST(){return NextResponse.json({error:"PAYMENT_PROVIDER_NOT_CONFIGURED",message:"Configure provider signature verification before enabling this webhook."},{status:501})}
