"use client";
/**
 * Edición del menú. Con Supabase: escribe directo en las tablas (el RLS solo deja al
 * dueño de ESE negocio) y sube fotos a `media/businesses/<negocio>/products/`.
 * Sin Supabase: guarda el menú editado en este navegador.
 */
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { slugify } from "@/lib/utils";
import type { BusinessWithMenu, Product, ProductOption } from "@/types/domain";

export type MenuCategory = BusinessWithMenu["categories"][number];
export type MenuProduct = MenuCategory["products"][number];
export type OptionDraft = Omit<ProductOption, "id" | "product_id" | "sort_order"> & { id?: string };
export type ProductDraft = Pick<
  Product,
  "name" | "description" | "price" | "category_id" | "bg_color" | "is_featured" | "is_available" | "image_cutout_url" | "product_type"
> & { id?: string; options: OptionDraft[] };

export interface MenuRepo {
  load(): Promise<MenuCategory[]>;
  saveCategory(c: { id?: string; name: string }): Promise<void>;
  deleteCategory(id: string): Promise<void>;
  reorderCategories(ids: string[]): Promise<void>;
  saveProduct(p: ProductDraft): Promise<void>;
  deleteProduct(id: string): Promise<void>;
  reorderProducts(ids: string[]): Promise<void>;
  setAvailable(id: string, available: boolean): Promise<void>;
  uploadImage(file: File): Promise<string>;
  /** Solo la foto (sin tocar extras ni precios). `null` la quita. */
  setImage(id: string, url: string | null): Promise<void>;
  /** Guarda el prompt copiado y marca "prompt listo" si aún no tiene foto. */
  setImagePrompt(id: string, prompt: string): Promise<void>;
}

const num = <T extends object>(o: T, keys: (keyof T)[]) => {
  const c = { ...o };
  for (const k of keys) (c as Record<keyof T, unknown>)[k] = Number(c[k]);
  return c;
};
export const sortMenu = (cats: MenuCategory[]): MenuCategory[] =>
  [...cats]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((c) => ({
      ...c,
      products: [...c.products]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((p) => ({ ...num(p, ["price"]), options: [...p.options].sort((a, b) => a.sort_order - b.sort_order).map((o) => num(o, ["extra_price"])) })),
    }));

const fail = (code: string, msg: string): never => {
  throw new Error(`${code}: ${msg}`);
};

function uniqueSlug(name: string, taken: Set<string>) {
  const base = slugify(name) || "producto";
  let s = base;
  for (let i = 2; taken.has(s); i++) s = `${base}-${i}`;
  return s;
}

function supabaseRepo(businessId: string): MenuRepo {
  const sb = getSupabaseBrowserClient();
  const ok = ({ error }: { error: unknown }) => {
    if (error) throw error;
  };
  const repo: MenuRepo = {
    async load() {
      const { data, error } = await sb
        .from("categories")
        .select("*, products(*, options:product_options(*))")
        .eq("business_id", businessId);
      if (error) throw error;
      // productos sin categoría (si se borró la suya): a una categoría virtual
      const { data: loose } = await sb.from("products").select("*, options:product_options(*)").eq("business_id", businessId).is("category_id", null);
      const cats = (data ?? []) as MenuCategory[];
      if (loose?.length) cats.push({ id: "", business_id: businessId, name: "Sin categoría", sort_order: 9999, products: loose as MenuProduct[] });
      return sortMenu(cats);
    },
    async saveCategory(c) {
      const name = c.name.trim();
      if (!name) fail("DAM_INVALID", "Escribe el nombre de la categoría");
      if (c.id) ok(await sb.from("categories").update({ name }).eq("id", c.id));
      else {
        const { data } = await sb.from("categories").select("sort_order").eq("business_id", businessId).order("sort_order", { ascending: false }).limit(1);
        ok(await sb.from("categories").insert({ business_id: businessId, name, sort_order: (data?.[0]?.sort_order ?? -1) + 1 }));
      }
    },
    async deleteCategory(id) {
      const { count } = await sb.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
      if (count) fail("DAM_NOT_EMPTY", "Mueve o borra sus productos antes de borrar la categoría");
      ok(await sb.from("categories").delete().eq("id", id));
    },
    async reorderCategories(ids) {
      await Promise.all(ids.map((id, i) => sb.from("categories").update({ sort_order: i }).eq("id", id).then(ok)));
    },
    async saveProduct(p) {
      const row = {
        business_id: businessId,
        category_id: p.category_id || null,
        name: p.name.trim(),
        description: p.description?.trim() || null,
        price: p.price,
        product_type: p.product_type,
        bg_color: p.bg_color,
        is_featured: p.is_featured,
        is_available: p.is_available,
        image_cutout_url: p.image_cutout_url,
        image_url: p.image_cutout_url,
        ...(p.image_cutout_url ? { image_status: "uploaded" as const } : {}),
      };
      let id = p.id;
      if (id) ok(await sb.from("products").update(row).eq("id", id));
      else {
        const { data: existing } = await sb.from("products").select("slug").eq("business_id", businessId);
        const slug = uniqueSlug(p.name, new Set((existing ?? []).map((x) => x.slug)));
        const { data: last } = await sb.from("products").select("sort_order").eq("business_id", businessId).order("sort_order", { ascending: false }).limit(1);
        const { data, error } = await sb
          .from("products")
          .insert({ ...row, slug, sort_order: (last?.[0]?.sort_order ?? -1) + 1 })
          .select("id")
          .single();
        if (error) throw error;
        id = data.id as string;
      }
      // extras: se conservan los ids existentes (el carrito de un cliente puede tenerlos)
      const { data: current } = await sb.from("product_options").select("id").eq("product_id", id);
      const keep = new Set(p.options.filter((o) => o.id).map((o) => o.id));
      const gone = (current ?? []).map((o) => o.id as string).filter((x) => !keep.has(x));
      if (gone.length) ok(await sb.from("product_options").delete().in("id", gone));
      const rows = p.options.map((o, i) => ({
        ...(o.id ? { id: o.id } : {}),
        product_id: id,
        group_name: o.group_name.trim(),
        name: o.name.trim(),
        extra_price: o.extra_price,
        is_required: o.is_required,
        max_select: o.max_select,
        sort_order: i,
      }));
      const upd = rows.filter((r) => "id" in r);
      const ins = rows.filter((r) => !("id" in r));
      if (upd.length) ok(await sb.from("product_options").upsert(upd));
      if (ins.length) ok(await sb.from("product_options").insert(ins));
    },
    async deleteProduct(id) {
      ok(await sb.from("products").delete().eq("id", id));
    },
    async reorderProducts(ids) {
      await Promise.all(ids.map((id, i) => sb.from("products").update({ sort_order: i }).eq("id", id).then(ok)));
    },
    async setAvailable(id, available) {
      ok(await sb.from("products").update({ is_available: available }).eq("id", id));
    },
    async uploadImage(file) {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `businesses/${businessId}/products/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (error) fail("DAM_UPLOAD", "No se pudo subir la imagen. Usa PNG, JPG o WebP de hasta 5 MB.");
      return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
    },
    async setImage(id, url) {
      ok(await sb.from("products").update({ image_cutout_url: url, image_url: url, image_status: url ? "uploaded" : "pending" }).eq("id", id));
    },
    async setImagePrompt(id, prompt) {
      ok(await sb.from("products").update({ image_prompt: prompt }).eq("id", id));
      ok(await sb.from("products").update({ image_status: "prompt_ready" }).eq("id", id).eq("image_status", "pending"));
    },
  };
  return repo;
}

// ---------------------------------------------------------------------------
// Demo: el menú editado vive en localStorage
// ---------------------------------------------------------------------------
export const demoMenuKey = (businessId: string) => `dam-demo-menu:${businessId}`;

/** Menú editado en este navegador (modo demo), si existe */
export function readDemoMenu(businessId: string): MenuCategory[] | null {
  try {
    const raw = localStorage.getItem(demoMenuKey(businessId));
    return raw ? (JSON.parse(raw) as MenuCategory[]) : null;
  } catch {
    return null;
  }
}

async function toDataUrl(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 700 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/webp", 0.82);
}

function demoRepo(businessId: string, initial: MenuCategory[]): MenuRepo {
  const get = () => readDemoMenu(businessId) ?? structuredClone(initial);
  const put = (cats: MenuCategory[]) => {
    try {
      localStorage.setItem(demoMenuKey(businessId), JSON.stringify(cats));
    } catch {
      fail("DAM_STORAGE_FULL", "El navegador no tiene espacio para guardar más fotos en modo demo");
    }
  };
  const allProducts = (cats: MenuCategory[]) => cats.flatMap((c) => c.products);
  return {
    async load() {
      return sortMenu(get());
    },
    async saveCategory(c) {
      const name = c.name.trim();
      if (!name) fail("DAM_INVALID", "Escribe el nombre de la categoría");
      const cats = get();
      if (c.id) cats.find((x) => x.id === c.id)!.name = name;
      else cats.push({ id: crypto.randomUUID(), business_id: businessId, name, sort_order: cats.length, products: [] });
      put(cats);
    },
    async deleteCategory(id) {
      const cats = get();
      if (cats.find((c) => c.id === id)?.products.length) fail("DAM_NOT_EMPTY", "Mueve o borra sus productos antes de borrar la categoría");
      put(cats.filter((c) => c.id !== id));
    },
    async reorderCategories(ids) {
      const cats = get();
      cats.forEach((c) => (c.sort_order = ids.indexOf(c.id)));
      put(cats);
    },
    async saveProduct(p) {
      const cats = get();
      const old = p.id ? allProducts(cats).find((x) => x.id === p.id) : undefined;
      const id = p.id ?? crypto.randomUUID();
      const product: MenuProduct = {
        ...(old ?? {
          id,
          business_id: businessId,
          slug: uniqueSlug(p.name, new Set(allProducts(cats).map((x) => x.slug))),
          image_url: null,
          floating_elements: [],
          sort_order: 999,
          image_prompt: null,
          image_status: "pending",
        }),
        id,
        category_id: p.category_id,
        name: p.name.trim(),
        description: p.description?.trim() || null,
        price: p.price,
        product_type: p.product_type,
        bg_color: p.bg_color,
        is_featured: p.is_featured,
        is_available: p.is_available,
        image_cutout_url: p.image_cutout_url,
        image_url: p.image_cutout_url,
        image_status: p.image_cutout_url ? "uploaded" : old?.image_status === "uploaded" ? "pending" : (old?.image_status ?? "pending"),
        options: p.options.map((o, i) => ({ ...o, id: o.id ?? crypto.randomUUID(), product_id: id, sort_order: i })),
      } as MenuProduct;
      for (const c of cats) c.products = c.products.filter((x) => x.id !== id);
      const target = cats.find((c) => c.id === p.category_id) ?? cats[0];
      if (!target) fail("DAM_INVALID", "Crea una categoría primero");
      if (old && old.category_id === p.category_id) product.sort_order = old.sort_order;
      else product.sort_order = target.products.length;
      target.products.push(product);
      put(cats);
    },
    async deleteProduct(id) {
      const cats = get();
      for (const c of cats) c.products = c.products.filter((x) => x.id !== id);
      put(cats);
    },
    async reorderProducts(ids) {
      const cats = get();
      for (const p of allProducts(cats)) if (ids.includes(p.id)) p.sort_order = ids.indexOf(p.id);
      put(cats);
    },
    async setAvailable(id, available) {
      const cats = get();
      allProducts(cats).find((x) => x.id === id)!.is_available = available;
      put(cats);
    },
    async uploadImage(file) {
      return toDataUrl(file);
    },
    async setImage(id, url) {
      const cats = get();
      const p = allProducts(cats).find((x) => x.id === id);
      if (!p) return;
      p.image_cutout_url = url;
      p.image_url = url;
      p.image_status = url ? "uploaded" : "pending";
      put(cats);
    },
    async setImagePrompt(id, prompt) {
      const cats = get();
      const p = allProducts(cats).find((x) => x.id === id);
      if (!p) return;
      p.image_prompt = prompt;
      if (p.image_status === "pending") p.image_status = "prompt_ready";
      put(cats);
    },
  };
}

export const createMenuRepo = (businessId: string, initial: MenuCategory[]): MenuRepo =>
  isSupabaseConfigured ? supabaseRepo(businessId) : demoRepo(businessId, initial);
