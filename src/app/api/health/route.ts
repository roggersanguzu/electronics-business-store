import { NextResponse } from "next/server";
import { integrationStatus } from "@/server/config/env";
import { mongoHealth } from "@/server/db/mongodb";
export async function GET(){const integrations=integrationStatus();let database=false;if(integrations.mongodb){try{database=await mongoHealth()}catch{database=false}}return NextResponse.json({status:database?"ok":"degraded",service:"musema-electronics",database,integrations,timestamp:new Date().toISOString()},{status:database?200:503})}
