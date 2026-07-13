import { connectMongo } from "@/server/db/mongodb";
import { AuditLogModel } from "@/server/db/models/audit-log";
import { InvoiceModel } from "@/server/db/models/invoice";
import { OrderModel } from "@/server/db/models/order";
import { PaymentModel } from "@/server/db/models/payment";
import { ProductModel } from "@/server/db/models/product";
import { UserModel } from "@/server/db/models/user";
import { NotificationModel } from "@/server/db/models/notification";
export async function getAdminSummary(){await connectMongo();const [sales,orders,customers,lowStock]=await Promise.all([OrderModel.aggregate<{total:number}>([{$match:{paymentStatus:"PAID"}},{$group:{_id:null,total:{$sum:"$total"}}}]),OrderModel.countDocuments(),UserModel.countDocuments({role:"CUSTOMER",status:"ACTIVE"}),ProductModel.countDocuments({status:"ACTIVE",$expr:{$lte:[{$subtract:["$stockOnHand","$stockReserved"]},"$lowStockThreshold"]}})]);return {revenue:sales[0]?.total??0,orders,customers,lowStock}}
export async function listPayments(){await connectMongo();return PaymentModel.find().populate({path:"orderId",select:"orderNumber customerName"}).sort({createdAt:-1}).limit(100).lean()}
export async function listInvoices(){await connectMongo();return InvoiceModel.find().populate({path:"orderId",select:"orderNumber customerName total"}).sort({createdAt:-1}).limit(100).lean()}
export async function listAdministrators(){await connectMongo();return UserModel.find({role:{$in:["ADMIN","SUPER_ADMIN"]},status:{$ne:"DELETED"}}).sort({createdAt:1}).lean()}
export async function listAuditLogs(){await connectMongo();return AuditLogModel.find().populate("actorId","firstName lastName email").sort({createdAt:-1}).limit(250).lean()}
export async function listCustomers(){await connectMongo();return UserModel.find({role:"CUSTOMER",status:{$ne:"DELETED"}}).sort({createdAt:-1}).limit(250).lean()}
export async function listNotifications(){await connectMongo();return NotificationModel.find().sort({createdAt:-1}).limit(250).lean()}

export type AdminSearchResult = {
  id: string;
  kind: "Product" | "Order" | "Customer";
  title: string;
  detail: string;
  href: string;
};

function escapeRegularExpression(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function searchAdmin(query: string, limit = 6): Promise<AdminSearchResult[]> {
  const normalizedQuery = query.trim().slice(0, 80);
  if (normalizedQuery.length < 2) return [];

  await connectMongo();
  const expression = new RegExp(escapeRegularExpression(normalizedQuery), "i");
  const [products, orders, customers] = await Promise.all([
    ProductModel.find({ $or: [{ name: expression }, { sku: expression }, { brand: expression }] })
      .select("name sku brand slug")
      .limit(limit)
      .lean(),
    OrderModel.find({ $or: [{ orderNumber: expression }, { customerName: expression }, { customerEmail: expression }, { customerPhone: expression }] })
      .select("orderNumber customerName status")
      .limit(limit)
      .lean(),
    UserModel.find({ status: { $ne: "DELETED" }, $or: [{ firstName: expression }, { lastName: expression }, { email: expression }, { phone: expression }] })
      .select("firstName lastName email role")
      .limit(limit)
      .lean(),
  ]);

  return [
    ...products.map((product) => ({
      id: String(product._id),
      kind: "Product" as const,
      title: product.name,
      detail: `${product.sku} | ${product.brand}`,
      href: `/shop/${product.slug}`,
    })),
    ...orders.map((order) => ({
      id: String(order._id),
      kind: "Order" as const,
      title: order.orderNumber,
      detail: `${order.customerName} | ${order.status.replaceAll("_", " ")}`,
      href: `/admin/orders/${order._id}`,
    })),
    ...customers.map((customer) => ({
      id: String(customer._id),
      kind: "Customer" as const,
      title: `${customer.firstName} ${customer.lastName}`,
      detail: `${customer.email} | ${customer.role.replaceAll("_", " ")}`,
      href: "/admin/customers",
    })),
  ].slice(0, limit * 2);
}
