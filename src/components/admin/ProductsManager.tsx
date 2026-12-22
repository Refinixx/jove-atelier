"use client";

import { useMemo, useState } from "react";
import { Check, ImageIcon, Loader2, Package, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { KpiCard, Pill, ToggleChip } from "@/components/admin/ui";
import SelectMenu from "@/components/ui/SelectMenu";
import { CATEGORIES, OCCASIONS, RECIPIENTS } from "@/lib/products";
import { cn, formatNaira, slugify } from "@/lib/format";
import type { Product, ProductCategory } from "@/lib/types";

const COLLECTION_OPTIONS = [
  { value: "best-sellers", label: "Best sellers" },
  { value: "new", label: "New arrivals" },
  { value: "under-50k", label: "Under ₦50k" },
  { value: "corporate", label: "Corporate" },
];

const IMAGE_OPTIONS = [
  { value: "/images/product-signature-edit.webp", label: "The Signature Edit" },
  { value: "/images/product-ph-grand-hamper.webp", label: "Port Harcourt Grand Hamper" },
  { value: "/images/product-amber-fig-candle.webp", label: "Amber & Fig Candle" },
  { value: "/images/product-slow-sunday.webp", label: "The Slow Sunday Box" },
  { value: "/images/product-boardroom-box.webp", label: "The Boardroom Box" },
  { value: "/images/product-quiet-morning.webp", label: "The Quiet Morning Tea Box" },
  { value: "/images/product-new-nest.webp", label: "The New Nest Box" },
  { value: "/images/product-thank-you.webp", label: "Thank You, Truly" },
  { value: "/images/product-just-because.webp", label: "The Just Because Box" },
  { value: "/images/product-birthday-bloom.webp", label: "The Birthday Edit" },
  { value: "/images/product-team-appreciation.webp", label: "The Team Appreciation Set" },
  { value: "/images/product-big-day-hamper.webp", label: "The Big Day Hamper" },
  { value: "/images/wrap-detail.webp", label: "Wrapped by hand (detail)" },
  { value: "/images/corporate-gifting.webp", label: "Corporate gifting" },
  { value: "/images/build-a-box.webp", label: "Build a box flat lay" },
];

interface ProductForm {
  name: string;
  category: ProductCategory;
  tagline: string;
  price: string;
  compareAtPrice: string;
  badge: string;
  image: string;
  stock: string;
  lowStockThreshold: string;
  status: "active" | "draft";
  isFeatured: boolean;
  collections: string[];
  shortDescription: string;
  description: string;
  contents: string;
  occasions: string[];
  recipients: string[];
  prepTime: string;
  boxSize: string;
  careNote: string;
}

function emptyForm(): ProductForm {
  return {
    name: "",
    category: "Gift Boxes",
    tagline: "",
    price: "",
    compareAtPrice: "",
    badge: "",
    image: IMAGE_OPTIONS[0].value,
    stock: "24",
    lowStockThreshold: "6",
    status: "active",
    isFeatured: false,
    collections: [],
    shortDescription: "",
    description: "",
    contents: "",
    occasions: [],
    recipients: [],
    prepTime: "Ready in 24 hours",
    boxSize: "Signature box · 28 × 22 × 11 cm",
    careNote: "",
  };
}

function formFromProduct(product: Product): ProductForm {
  return {
    name: product.name,
    category: product.category,
    tagline: product.tagline,
    price: String(product.price),
    compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : "",
    badge: product.badge || "",
    image: product.image,
    stock: String(product.stock ?? 24),
    lowStockThreshold: String(product.lowStockThreshold ?? 6),
    status: product.status === "draft" ? "draft" : "active",
    isFeatured: Boolean(product.isFeatured),
    collections: [...product.collections],
    shortDescription: product.shortDescription,
    description: product.description.join("\n\n"),
    contents: product.contents.join("\n"),
    occasions: [...product.occasions],
    recipients: [...product.recipients],
    prepTime: product.prepTime,
    boxSize: product.boxSize,
    careNote: product.careNote || "",
  };
}

function payloadFromProduct(product: Product, patch: Partial<Product> = {}) {
  const merged = { ...product, ...patch };
  return {
    name: merged.name,
    category: merged.category,
    tagline: merged.tagline,
    price: merged.price,
    compareAtPrice: merged.compareAtPrice ?? null,
    badge: merged.badge || "",
    image: merged.image,
    stock: merged.stock ?? 24,
    lowStockThreshold: merged.lowStockThreshold ?? 6,
    status: merged.status ?? "active",
    isFeatured: Boolean(merged.isFeatured),
    collections: merged.collections,
    shortDescription: merged.shortDescription,
    description: merged.description,
    contents: merged.contents,
    occasions: merged.occasions,
    recipients: merged.recipients,
    prepTime: merged.prepTime,
    boxSize: merged.boxSize,
    careNote: merged.careNote || "",
  };
}

function payloadFromForm(form: ProductForm) {
  return {
    name: form.name,
    category: form.category,
    tagline: form.tagline,
    price: Number(form.price),
    compareAtPrice: form.compareAtPrice === "" ? null : Number(form.compareAtPrice),
    badge: form.badge,
    image: form.image,
    stock: Number(form.stock),
    lowStockThreshold: Number(form.lowStockThreshold),
    status: form.status,
    isFeatured: form.isFeatured,
    collections: form.collections,
    shortDescription: form.shortDescription,
    description: form.description,
    contents: form.contents,
    occasions: form.occasions,
    recipients: form.recipients,
    prepTime: form.prepTime,
    boxSize: form.boxSize,
    careNote: form.careNote,
  };
}

export default function ProductsManager({ initialProducts, initialQuery = "", startNew = false }: { initialProducts: Product[]; initialQuery?: string; startNew?: boolean }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [query, setQuery] = useState(initialQuery);
  const [statusTab, setStatusTab] = useState<"all" | "active" | "draft">("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [editing, setEditing] = useState<{ id: string | null } | null>(startNew ? { id: null } : null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const stats = useMemo(() => {
    const active = products.filter((product) => (product.status ?? "active") === "active");
    const drafts = products.length - active.length;
    const low = active.filter((product) => (product.stock ?? 0) <= (product.lowStockThreshold ?? 6));
    return { active: active.length, drafts, low: low.length };
  }, [products]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = products.filter((product) => {
      const status = product.status ?? "active";
      if (statusTab !== "all" && status !== statusTab) return false;
      if (category !== "all" && product.category !== category) return false;
      if (!needle) return true;
      return [product.name, product.slug, product.category, product.tagline, product.badge || "", product.shortDescription].join(" ").toLowerCase().includes(needle);
    });
    return [...list].sort((a, b) => {
      if (sort === "price-high") return b.price - a.price;
      if (sort === "price-low") return a.price - b.price;
      if (sort === "stock-low") return (a.stock ?? 0) - (b.stock ?? 0);
      if (sort === "name") return a.name.localeCompare(b.name);
      return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) || a.name.localeCompare(b.name);
    });
  }, [products, query, statusTab, category, sort]);

  function openNew() {
    setEditing({ id: null });
    setForm(emptyForm());
    setFormError("");
    setMessage(null);
  }

  function openEdit(product: Product) {
    setEditing({ id: product.id });
    setForm(formFromProduct(product));
    setFormError("");
    setMessage(null);
  }

  function update<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (formError) setFormError("");
  }

  function toggleList(key: "collections" | "occasions" | "recipients", value: string) {
    setForm((current) => ({
      ...current,
      [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value],
    }));
  }

  async function saveProduct(event: React.FormEvent) {
    event.preventDefault();
    if (saving || !editing) return;
    setFormError("");
    if (form.name.trim().length < 2) return setFormError("Add a gift name.");
    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) return setFormError("Enter a valid price in Naira.");
    if (form.shortDescription.trim().length < 10) return setFormError("Add a short description.");
    if (form.description.trim().length < 10) return setFormError("Add at least one description paragraph.");
    if (form.contents.trim().length < 2) return setFormError("List at least one item inside the gift.");

    setSaving(true);
    try {
      const url = editing.id ? `/api/admin/products/${encodeURIComponent(editing.id)}` : "/api/admin/products";
      const res = await fetch(url, {
        method: editing.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadFromForm(form)),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; product?: Product; error?: string };
      if (!res.ok || !data.ok || !data.product) {
        setFormError(data.error || "Could not save this gift. Please try again.");
        setSaving(false);
        return;
      }
      const saved = data.product;
      setProducts((current) => {
        const exists = current.some((product) => product.id === saved.id);
        return exists ? current.map((product) => (product.id === saved.id ? saved : product)) : [saved, ...current];
      });
      setEditing(null);
      setMessage({ tone: "ok", text: `${saved.name} saved${saved.status === "draft" ? " as a draft" : " — it's live on the storefront"}.` });
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(product: Product) {
    if (busyId) return;
    setBusyId(product.id);
    setMessage(null);
    const nextStatus = (product.status ?? "active") === "active" ? "draft" : "active";
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadFromProduct(product, { status: nextStatus })),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; product?: Product; error?: string };
      if (!res.ok || !data.ok || !data.product) {
        setMessage({ tone: "error", text: data.error || "Could not update this gift." });
        setBusyId(null);
        return;
      }
      const updated = data.product;
      setProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage({ tone: "ok", text: `${updated.name} is now ${updated.status === "active" ? "live on the storefront" : "hidden as a draft"}.` });
    } catch {
      setMessage({ tone: "error", text: "Could not reach the server." });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteProduct() {
    if (!editing?.id) return;
    const product = products.find((item) => item.id === editing.id);
    if (!product) return;
    if (typeof window !== "undefined" && !window.confirm(`Delete "${product.name}" from the store? This cannot be undone.`)) return;
    setSaving(true);
    setFormError("");
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFormError(data.error || "Could not delete this gift.");
        setSaving(false);
        return;
      }
      setProducts((current) => current.filter((item) => item.id !== product.id));
      setEditing(null);
      setMessage({ tone: "ok", text: `${product.name} was removed from the store.` });
    } catch {
      setFormError("Could not reach the server.");
    } finally {
      setSaving(false);
    }
  }

  const editingProduct = editing?.id ? products.find((product) => product.id === editing.id) ?? null : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted">Store workspace · Products</p>
          <h1 className="mt-2 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink sm:text-[38px]">The gift collection</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">Edit prices, stock, badges and descriptions. Changes appear on the storefront immediately.</p>
        </div>
        <button type="button" onClick={openNew} className="btn btn-primary !px-5 !py-3 text-xs">
          <Plus className="h-4 w-4" /> Add gift
        </button>
      </div>

      {message ? (
        <div className={cn("flex items-start gap-2.5 rounded-[20px] px-4 py-3.5 text-xs font-medium", message.tone === "ok" ? "bg-[#e9f0e2] text-[#3f6037]" : "bg-[#f9e3e0] text-[#9a2f37]")}>
          {message.tone === "ok" ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
          <span className="flex-1">{message.text}</span>
          <button type="button" onClick={() => setMessage(null)} aria-label="Dismiss message" className="opacity-60 hover:opacity-100"><X className="h-3.5 w-3.5" /></button>
        </div>
      ) : null}

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiCard label="Total gifts" value={String(products.length)} note="In the SQLite catalogue" icon="package" tone="ink" />
        <KpiCard label="Live on storefront" value={String(stats.active)} note="Active products customers can buy" icon="bag" tone="green" />
        <KpiCard label="Drafts" value={String(stats.drafts)} note="Hidden from the storefront" icon="star" tone="amber" />
        <KpiCard label="Low stock" value={String(stats.low)} note="Active gifts at or below threshold" icon="clock" tone="rose" />
      </section>

      <div className="admin-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-line p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "active", "draft"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusTab(tab)}
                className={cn("rounded-full px-3.5 py-2 text-xs font-semibold capitalize transition", statusTab === tab ? "bg-ink text-cream" : "bg-paper text-ink-soft hover:bg-cream")}
              >
                {tab === "all" ? "All gifts" : tab === "active" ? "Active" : "Drafts"}
                <span className="ml-1.5 text-[10px] opacity-60">{tab === "all" ? products.length : tab === "active" ? stats.active : stats.drafts}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex h-10 items-center gap-2 rounded-full bg-paper px-3.5 transition-colors focus-within:bg-cream sm:w-64">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search gifts…" aria-label="Search products" className="min-w-0 flex-1 bg-transparent text-xs font-medium outline-none placeholder:font-normal placeholder:text-muted" />
              {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-muted hover:text-ink"><X className="h-3.5 w-3.5" /></button> : null}
            </div>
            <SelectMenu value={category} onChange={setCategory} options={[{ value: "all", label: "All categories" }, ...CATEGORIES.map((item) => ({ value: item.name, label: item.name }))]} ariaLabel="Filter by category" variant="pill" />
            <SelectMenu
              value={sort}
              onChange={setSort}
              options={[
                { value: "featured", label: "Featured first" },
                { value: "name", label: "Name A–Z" },
                { value: "price-high", label: "Price: high to low" },
                { value: "price-low", label: "Price: low to high" },
                { value: "stock-low", label: "Lowest stock" },
              ]}
              ariaLabel="Sort products"
              variant="pill"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left">
            <thead>
              <tr className="border-b border-line bg-paper/60 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                <th className="px-5 py-3.5 sm:px-6">Gift</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Featured</th>
                <th className="px-5 py-3.5 text-right sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/80">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">No gifts match this view</p>
                    <p className="mt-1 text-xs text-muted">Try another filter, or add a new gift to the collection.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const status = product.status ?? "active";
                  const stock = product.stock ?? 24;
                  const threshold = product.lowStockThreshold ?? 6;
                  return (
                    <tr key={product.id} className="text-[12.5px] transition hover:bg-paper/50">
                      <td className="px-5 py-3.5 sm:px-6">
                        <div className="flex items-center gap-3">
                          <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-cream">
                            <SmartImage src={product.image} alt={product.name} fill sizes="48px" className="object-cover" />
                          </span>
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-bold text-ink">{product.name}</p>
                            <p className="mt-0.5 max-w-[220px] truncate text-[10.5px] text-muted">{product.badge ? `${product.badge} · ` : ""}{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-soft">{product.category}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-ink">{formatNaira(product.price)}</p>
                        {product.compareAtPrice ? <p className="text-[10.5px] text-muted line-through">{formatNaira(product.compareAtPrice)}</p> : null}
                      </td>
                      <td className="px-4 py-3.5">
                        <Pill tone={stock <= 0 ? "red" : stock <= threshold ? "amber" : "green"}>{stock <= 0 ? "Sold out" : `${stock} in stock`}</Pill>
                      </td>
                      <td className="px-4 py-3.5"><Pill tone={status === "active" ? "green" : "gray"}>{status === "active" ? "Active" : "Draft"}</Pill></td>
                      <td className="px-4 py-3.5">{product.isFeatured ? <Star className="h-4 w-4 fill-gold text-gold" /> : <span className="text-muted/40">—</span>}</td>
                      <td className="px-5 py-3.5 text-right sm:px-6">
                        <div className="flex items-center justify-end gap-1.5">
                          <button type="button" onClick={() => toggleStatus(product)} disabled={busyId === product.id} className="rounded-full bg-paper px-3 py-1.5 text-[10.5px] font-bold text-ink transition hover:bg-cream disabled:opacity-50">
                            {busyId === product.id ? "Saving…" : status === "active" ? "Unpublish" : "Publish"}
                          </button>
                          <button type="button" onClick={() => openEdit(product)} className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-[10.5px] font-bold text-cream transition hover:bg-brand">
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-line px-5 py-3.5 text-[11px] text-muted sm:px-6">
          <span>Showing {filtered.length} of {products.length} gifts</span>
          <span>Price, stock and availability update live on the storefront</span>
        </div>
      </div>

      {/* Product editor modal */}
      {editing ? (
        <div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-label={editingProduct ? `Edit ${editingProduct.name}` : "Add a new gift"}>
          <button type="button" aria-label="Close editor" onClick={() => !saving && setEditing(null)} className="absolute inset-0" />
          <form onSubmit={saveProduct} noValidate className="animate-fade-up relative flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[30px] bg-[#fffdf9] shadow-2xl sm:rounded-[30px]">
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3.5">
                <span className="relative hidden h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-cream sm:block">
                  <SmartImage src={form.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{editingProduct ? "Edit gift" : "New gift"}</p>
                  <h2 className="mt-0.5 font-display text-[24px] font-bold leading-tight tracking-[-0.035em] text-ink">{form.name.trim() || "Untitled gift"}</h2>
                </div>
              </div>
              <button type="button" onClick={() => !saving && setEditing(null)} aria-label="Close editor" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition hover:bg-cream">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
              {formError ? <div role="alert" className="rounded-2xl bg-[#f9e3e0] px-4 py-3 text-xs font-medium leading-relaxed text-[#9a2f37]">{formError}</div> : null}

              {/* Basics */}
              <section>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-muted">01 · The basics</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="field-label">Gift name *</span>
                    <input value={form.name} onChange={(event) => update("name", event.target.value)} maxLength={100} placeholder="e.g. The Signature Edit" className="field" />
                    {!editingProduct && form.name.trim() ? <span className="mt-1 block text-[10.5px] text-muted">URL: /gifts/{slugify(form.name)}</span> : null}
                  </label>
                  <div>
                    <span className="field-label">Category *</span>
                    <SelectMenu value={form.category} onChange={(value) => update("category", value as ProductCategory)} options={CATEGORIES.map((item) => ({ value: item.name, label: item.name }))} ariaLabel="Category" variant="field" />
                  </div>
                  <label className="block">
                    <span className="field-label">Badge <span className="font-normal text-muted">(optional)</span></span>
                    <input value={form.badge} onChange={(event) => update("badge", event.target.value.slice(0, 40))} placeholder="e.g. Most gifted" className="field" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="field-label">Short tagline *</span>
                    <input value={form.tagline} onChange={(event) => update("tagline", event.target.value.slice(0, 140))} placeholder="e.g. Our house curation, wrapped in burgundy." className="field" />
                  </label>
                </div>
              </section>

              {/* Price & stock */}
              <section>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-muted">02 · Price &amp; stock</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="block">
                    <span className="field-label">Price (₦) *</span>
                    <input type="number" min="0" step="500" value={form.price} onChange={(event) => update("price", event.target.value)} placeholder="65000" className="field" />
                  </label>
                  <label className="block">
                    <span className="field-label">Compare-at (₦)</span>
                    <input type="number" min="0" step="500" value={form.compareAtPrice} onChange={(event) => update("compareAtPrice", event.target.value)} placeholder="Optional" className="field" />
                  </label>
                  <label className="block">
                    <span className="field-label">Stock on hand *</span>
                    <input type="number" min="0" step="1" value={form.stock} onChange={(event) => update("stock", event.target.value)} className="field" />
                  </label>
                  <label className="block">
                    <span className="field-label">Low-stock alert at</span>
                    <input type="number" min="1" step="1" value={form.lowStockThreshold} onChange={(event) => update("lowStockThreshold", event.target.value)} className="field" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="field-label">Prep time</span>
                    <input value={form.prepTime} onChange={(event) => update("prepTime", event.target.value.slice(0, 80))} placeholder="Ready in 24 hours" className="field" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="field-label">Box size line</span>
                    <input value={form.boxSize} onChange={(event) => update("boxSize", event.target.value.slice(0, 120))} placeholder="Signature box · 28 × 22 × 11 cm" className="field" />
                  </label>
                </div>
              </section>

              {/* Story & contents */}
              <section>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-muted">03 · Story, image &amp; contents</p>
                <div className="mt-3 grid gap-4">
                  <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                    <div>
                      <span className="field-label">Product photo *</span>
                      <div className="relative mb-2 aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-cream">
                        <SmartImage src={form.image} alt="" fill sizes="180px" className="object-cover" />
                        <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-cream/90 px-2 py-1 text-[9.5px] font-bold text-brand-deep"><ImageIcon className="h-3 w-3" /> Preview</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <span className="field-label">Choose from the image library</span>
                        <SelectMenu value={form.image} onChange={(value) => update("image", value)} options={IMAGE_OPTIONS} ariaLabel="Product image" variant="field" searchable maxMenuWidth={360} />
                        <label className="mt-2 block">
                          <span className="field-label">…or paste an image path / URL</span>
                          <input value={form.image} onChange={(event) => update("image", event.target.value.slice(0, 300))} placeholder="/images/product-name.webp" className="field" />
                        </label>
                      </div>
                      <label className="block">
                        <span className="field-label">Short description * <span className="font-normal text-muted">(shown near price &amp; in search)</span></span>
                        <textarea value={form.shortDescription} onChange={(event) => update("shortDescription", event.target.value.slice(0, 500))} rows={3} placeholder="A warm, useful mix of scent, coffee, chocolate and something to write in." className="field resize-none" />
                      </label>
                    </div>
                  </div>
                  <label className="block">
                    <span className="field-label">Full description * <span className="font-normal text-muted">(separate paragraphs with a blank line)</span></span>
                    <textarea value={form.description} onChange={(event) => update("description", event.target.value)} rows={4} placeholder="Tell the story of this gift…" className="field resize-none" />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="field-label">What&apos;s inside * <span className="font-normal text-muted">(one item per line)</span></span>
                      <textarea value={form.contents} onChange={(event) => update("contents", event.target.value)} rows={5} placeholder={"Amber & Fig candle, 120g\nStoneware mug\nHandwritten gift note"} className="field resize-none" />
                    </label>
                    <label className="block">
                      <span className="field-label">Care note <span className="font-normal text-muted">(optional)</span></span>
                      <textarea value={form.careNote} onChange={(event) => update("careNote", event.target.value.slice(0, 500))} rows={5} placeholder="Candle care, storage or handling notes…" className="field resize-none" />
                    </label>
                  </div>
                </div>
              </section>

              {/* Placement */}
              <section>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-muted">04 · Placement &amp; visibility</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <span className="field-label">Store status</span>
                    <SelectMenu
                      value={form.status}
                      onChange={(value) => update("status", value as "active" | "draft")}
                      options={[
                        { value: "active", label: "Active — live on storefront", hint: "Customers can view and add to bag" },
                        { value: "draft", label: "Draft — hidden", hint: "Only visible here in admin" },
                      ]}
                      ariaLabel="Store status"
                      variant="field"
                    />
                    <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-[18px] bg-paper px-4 py-3">
                      <input type="checkbox" checked={form.isFeatured} onChange={(event) => update("isFeatured", event.target.checked)} className="peer sr-only" />
                      <span aria-hidden="true" className={cn("relative h-6 w-11 rounded-full transition", form.isFeatured ? "bg-brand" : "bg-line")}>
                        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all", form.isFeatured ? "left-[22px]" : "left-0.5")} />
                      </span>
                      <span className="text-[12px] font-semibold text-ink">Feature in the most-gifted edit</span>
                    </label>
                  </div>
                  <div>
                    <span className="field-label">Collections</span>
                    <div className="flex flex-wrap gap-2">
                      {COLLECTION_OPTIONS.map((item) => (
                        <ToggleChip key={item.value} active={form.collections.includes(item.value)} onClick={() => toggleList("collections", item.value)}>{item.label}</ToggleChip>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="field-label">Occasions</span>
                    <div className="flex flex-wrap gap-2">
                      {OCCASIONS.map((item) => (
                        <ToggleChip key={item} active={form.occasions.includes(item)} onClick={() => toggleList("occasions", item)}>{item}</ToggleChip>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="field-label">Who it&apos;s for</span>
                    <div className="flex flex-wrap gap-2">
                      {RECIPIENTS.map((item) => (
                        <ToggleChip key={item} active={form.recipients.includes(item)} onClick={() => toggleList("recipients", item)}>{item}</ToggleChip>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white px-5 py-4 sm:px-6">
              <div>
                {editingProduct ? (
                  <button type="button" onClick={deleteProduct} disabled={saving} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11.5px] font-bold text-[#9a2f37] transition hover:bg-[#f9e3e0] disabled:opacity-50">
                    <Trash2 className="h-3.5 w-3.5" /> Delete gift
                  </button>
                ) : (
                  <span className="flex items-center gap-1.5 text-[11px] text-muted"><Package className="h-3.5 w-3.5" /> New gifts go live immediately unless saved as a draft.</span>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                <button type="button" onClick={() => !saving && setEditing(null)} className="btn btn-light !px-4 !py-3 text-xs">Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary !px-5 !py-3 text-xs disabled:opacity-60">
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  {saving ? "Saving…" : editingProduct ? "Save changes" : "Add gift to store"}
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
