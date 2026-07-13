"use client";

import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function CategoryForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/categories", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: String(form.get("name")), slug: String(form.get("slug")), description: String(form.get("description")), sortOrder: Number(form.get("sortOrder")), isVisible: Boolean(form.get("isVisible")) }) });
    const result = await response.json();
    if (!response.ok) { setError(result.message ?? result.error ?? "Unable to create category"); setBusy(false); return; }
    router.push("/admin/categories");
    router.refresh();
  }

  return <form onSubmit={submit} className="card max-w-2xl p-6"><div className="grid gap-4 sm:grid-cols-2"><label><span className="label">Category name</span><input name="name" className="input" required /></label><label><span className="label">URL slug</span><input name="slug" className="input" required pattern="[a-z0-9-]+" placeholder="mobile-phones" /></label><label className="sm:col-span-2"><span className="label">Description</span><textarea name="description" className="input min-h-28" /></label><label><span className="label">Sort order</span><input name="sortOrder" className="input" type="number" min="0" defaultValue="0" /></label><label className="flex items-center gap-3 pt-7"><input name="isVisible" type="checkbox" defaultChecked className="size-5 accent-blue-600" /><span className="font-semibold">Visible in storefront</span></label></div>{error&&<p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button disabled={busy} className="btn btn-primary mt-6"><Save size={18}/>{busy?"Saving...":"Create category"}</button></form>;
}
