"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Trash2, Upload, X } from "lucide-react";
import { SIZE_PRESETS } from "@/config/store";
import { cn } from "@/lib/utils";

export interface ProductFormValues {
  id?: string; name: string; description: string; categoryId: string; price: number | null;
  images: string[]; sizes: string[]; colors: string[]; isAvailable: boolean; isFeatured: boolean;
}

function TagInput({ label, values, onChange, suggestions }: { label: string; values: string[]; onChange: (v: string[]) => void; suggestions?: string[] }) {
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const items = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (items.length) onChange([...new Set([...values, ...items])]);
    setDraft("");
  };
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 bg-sand-100 py-1 pl-3 pr-1.5 text-sm">{v}
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))} className="p-0.5 hover:text-danger"><X size={14} /></button></span>
        ))}
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => draft && add(draft)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(draft); } }} placeholder="Type and press Enter" aria-label={`Add ${label.toLowerCase()}`} className="field w-48 py-1.5" />
      </div>
      {suggestions && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions.filter((s) => !values.includes(s)).map((s) => <button key={s} type="button" onClick={() => add(s)} className="border border-sand-300 px-2.5 py-1 text-xs hover:border-charcoal">+ {s}</button>)}
        </div>
      )}
    </div>
  );
}

export function ProductForm({ initial, categories }: { initial: ProductFormValues; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const [v, setV] = useState<ProductFormValues>(initial);
  const [priceText, setPriceText] = useState(initial.price?.toString() ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof ProductFormValues>(k: K, val: ProductFormValues[K]) => setV((p) => ({ ...p, [k]: val }));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setErrors((e) => ({ ...e, images: "" }));
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body }).catch(() => null);
      const data = await res?.json().catch(() => ({}));
      if (res?.ok) urls.push(data.url);
      else setErrors((e) => ({ ...e, images: `${file.name}: ${data?.error ?? "upload failed"}` }));
    }
    setV((p) => ({ ...p, images: [...p.images, ...urls].slice(0, 10) }));
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const price = priceText.trim() === "" ? null : Number(priceText);
    if (price !== null && (!Number.isInteger(price) || price < 1)) { setErrors({ price: "Enter a whole number of rupees, or leave empty" }); setSaving(false); return; }
    const { id, ...payload } = v;
    const res = await fetch(id ? `/api/admin/products/${id}` : "/api/admin/products", { method: id ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, price }) }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    if (res?.ok) { router.push("/admin/products"); router.refresh(); return; }
    setErrors({ ...(data?.fields ?? {}), form: data?.error ?? "Could not save" });
    setSaving(false);
  }

  const err = (k: string) => errors[k] && <p className="mt-1.5 text-sm text-danger">{errors[k]}</p>;

  return (
    <form onSubmit={save} className="max-w-3xl space-y-7">
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">Product name</label>
        <input id="name" value={v.name} onChange={(e) => set("name", e.target.value)} className={cn("field", errors.name && "field-error")} maxLength={120} />{err("name")}
      </div>
      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">Description</label>
        <textarea id="description" rows={5} value={v.description} onChange={(e) => set("description", e.target.value)} className={cn("field", errors.description && "field-error")} maxLength={4000} />{err("description")}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-semibold">Category</label>
          <select id="category" value={v.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={cn("field", errors.categoryId && "field-error")}>
            <option value="">Choose a category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>{err("categoryId")}
        </div>
        <div>
          <label htmlFor="price" className="mb-1.5 block text-sm font-semibold">Price in ₹ (optional)</label>
          <input id="price" inputMode="numeric" value={priceText} onChange={(e) => setPriceText(e.target.value.replace(/[^\d]/g, ""))} placeholder="Leave empty for “price on enquiry”" className={cn("field", errors.price && "field-error")} />{err("price")}
        </div>
      </div>

      <TagInput label="Sizes" values={v.sizes} onChange={(x) => set("sizes", x)} suggestions={SIZE_PRESETS} />
      <TagInput label="Colours" values={v.colors} onChange={(x) => set("colors", x)} />

      <div>
        <p className="mb-1.5 text-sm font-semibold">Images <span className="font-normal text-muted">(first image is the cover; JPG, PNG or WebP up to 5 MB)</span></p>
        <ul className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {v.images.map((src, i) => (
            <li key={src} className="group relative aspect-[4/5] bg-sand-100">
              <Image src={src} alt={`Product image ${i + 1}`} fill sizes="150px" unoptimized className="object-cover" />
              {i === 0 && <span className="absolute left-0 top-0 bg-charcoal px-2 py-0.5 text-xs text-paper">Cover</span>}
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-charcoal/80 p-1 text-paper opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                {i > 0 ? <button type="button" onClick={() => set("images", [src, ...v.images.filter((x) => x !== src)])} className="px-1.5 text-xs underline">Make cover</button> : <span />}
                <button type="button" aria-label="Remove image" onClick={() => set("images", v.images.filter((x) => x !== src))} className="p-1"><Trash2 size={14} /></button>
              </div>
            </li>
          ))}
        </ul>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
        <button type="button" disabled={uploading || v.images.length >= 10} onClick={() => fileRef.current?.click()} className="btn btn-line">{uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}Upload images</button>
        {err("images")}
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <label className="flex items-center gap-2.5"><input type="checkbox" className="h-4 w-4 accent-accent" checked={v.isAvailable} onChange={(e) => set("isAvailable", e.target.checked)} />Available</label>
        <label className="flex items-center gap-2.5"><input type="checkbox" className="h-4 w-4 accent-accent" checked={v.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} />Featured on homepage</label>
      </div>

      {errors.form && <p role="alert" className="border-l-4 border-danger bg-danger/10 px-3 py-2 text-sm">{errors.form}</p>}
      <div className="flex gap-3">
        <button disabled={saving || uploading} className="btn btn-dark">{saving ? <Loader2 size={16} className="animate-spin" /> : v.id ? "Save changes" : "Add product"}</button>
        <button type="button" onClick={() => router.push("/admin/products")} className="btn btn-line"><ArrowLeft size={16} />Cancel</button>
      </div>
    </form>
  );
}
