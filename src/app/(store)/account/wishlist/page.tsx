import { ProductCard } from "@/components/store/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireUser } from "@/server/auth/session";
import { getWishlistProducts } from "@/server/queries/account";
export default async function WishlistPage(){const user=await requireUser();const products=await getWishlistProducts(user.id);return <div><h2 className="text-xl font-black">Saved products</h2><p className="mt-1 text-sm text-slate-500">Products you want to revisit later.</p>{products.length?<div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{products.map((product)=><ProductCard key={product.id} product={product}/>)}</div>:<div className="mt-5"><EmptyState title="No saved products" message="Use the heart button on a product to save it here."/></div>}</div>}
