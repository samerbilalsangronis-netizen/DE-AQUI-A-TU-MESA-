"use server";
import { revalidatePath } from "next/cache";
import { getPanelContext } from "@/lib/panel";

/** Tras editar el menú o los ajustes: la tienda pública muestra los cambios al instante. */
export async function revalidateStore() {
  const { business } = await getPanelContext("/panel");
  revalidatePath("/");
  revalidatePath(`/${business.slug}`);
  revalidatePath(`/${business.slug}/pedido`);
  revalidatePath("/buscar");
}
