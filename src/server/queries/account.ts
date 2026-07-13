import { connectMongo } from "@/server/db/mongodb";
import { NotificationModel } from "@/server/db/models/notification";
import { UserModel } from "@/server/db/models/user";
import { WishlistModel } from "@/server/db/models/wishlist";
import { toProduct } from "@/server/queries/catalog";
export async function getAccount(userId:string){await connectMongo();return UserModel.findById(userId).lean()}
export async function getWishlistProducts(userId:string){await connectMongo();const wishlist=await WishlistModel.findOne({userId}).populate({path:"productIds",populate:{path:"categoryId",select:"name"}}).lean();if(!wishlist)return [];return wishlist.productIds.flatMap((record)=>record&&typeof record==="object"?[toProduct(record as never)]:[])}
export async function getNotifications(userId:string){await connectMongo();return NotificationModel.find({userId}).sort({createdAt:-1}).limit(100).lean()}
