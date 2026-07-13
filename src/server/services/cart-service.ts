import { randomUUID } from "crypto";
import { connectMongo } from "@/server/db/mongodb";
import { CartModel } from "@/server/db/models/cart";
import { toProduct } from "@/server/queries/catalog";

export function newCartSessionId() { return randomUUID(); }
export async function getCart(sessionId: string) {
  await connectMongo();
  return CartModel.findOne({ sessionId }).populate({path:"items.productId",populate:{path:"categoryId",select:"name"}}).lean();
}
export async function getCartView(sessionId?: string){if(!sessionId)return {items:[],subtotal:0};const cart=await getCart(sessionId);if(!cart)return {items:[],subtotal:0};const items=cart.items.flatMap((item)=>{if(!item.productId||typeof item.productId!=="object")return [];const product=toProduct(item.productId as never);return [{product,quantity:item.quantity,lineTotal:product.price*item.quantity}]});return {items,subtotal:items.reduce((sum,item)=>sum+item.lineTotal,0)}}
export async function setCartItem(sessionId: string, productId: string, quantity: number) {
  await connectMongo();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const cart = await CartModel.findOneAndUpdate({ sessionId }, { $setOnInsert: { sessionId }, $set: { expiresAt } }, { returnDocument: "after", upsert: true });
  const existing = cart.items.find((item) => String(item.productId) === productId);
  if (quantity <= 0) cart.items.pull({ productId });
  else if (existing) existing.quantity = Math.min(50, quantity);
  else cart.items.push({ productId: productId as never, quantity: Math.min(50, quantity) });
  await cart.save();
  return cart;
}
