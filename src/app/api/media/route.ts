import { NextRequest,NextResponse } from "next/server";
import { authorizeAdminApi } from "@/server/auth/admin-api";
import { connectMongo } from "@/server/db/mongodb";
import { MediaAssetModel } from "@/server/db/models/media-asset";
import { deleteCloudinaryAsset } from "@/server/integrations/cloudinary";
import { mediaAssetSchema } from "@/server/validation/catalog";
export async function POST(request:NextRequest){const unauthorized=await authorizeAdminApi(request);if(unauthorized)return unauthorized;const parsed=mediaAssetSchema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"VALIDATION_ERROR",details:parsed.error.flatten()},{status:400});await connectMongo();const asset=await MediaAssetModel.findOneAndUpdate({publicId:parsed.data.publicId},{$set:parsed.data},{returnDocument:"after",upsert:true,runValidators:true});return NextResponse.json({data:asset},{status:201})}
export async function DELETE(request:NextRequest){const unauthorized=await authorizeAdminApi(request);if(unauthorized)return unauthorized;const publicId=request.nextUrl.searchParams.get("publicId");if(!publicId)return NextResponse.json({error:"PUBLIC_ID_REQUIRED"},{status:400});await connectMongo();const asset=await MediaAssetModel.findOne({publicId});if(!asset)return NextResponse.json({error:"NOT_FOUND"},{status:404});await deleteCloudinaryAsset(asset.publicId,asset.resourceType);await asset.deleteOne();return NextResponse.json({success:true})}
