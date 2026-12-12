import { Settings } from "@/components/settings/Settings";
import { getPanelContext } from "@/lib/panel";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { revalidateStore } from "../actions";
import { createStaff, removeStaff } from "./actions";

export const metadata = { title: "Ajustes" };

async function getStaff(businessId: string) {
  // el RLS deja al dueño leer los perfiles de su staff; el correo vive en Auth (service role)
  const supabase = await getSupabaseServerClient();
  const { data } = await supabase.from("profiles").select("id, full_name").eq("business_id", businessId).eq("role", "business_staff");
  let admin: ReturnType<typeof getSupabaseAdminClient> | null = null;
  try {
    admin = getSupabaseAdminClient();
  } catch {
    admin = null;
  }
  return Promise.all(
    (data ?? []).map(async (p) => ({
      id: p.id as string,
      name: (p.full_name as string | null) ?? "Sin nombre",
      email: admin ? ((await admin.auth.admin.getUserById(p.id)).data.user?.email ?? null) : null,
    })),
  );
}

export default async function SettingsPage() {
  const { business, demo } = await getPanelContext("/panel/ajustes", ["business_owner"]);
  const staff = demo ? [] : await getStaff(business.id);
  return <Settings business={business} staff={staff} demo={demo} onSaved={revalidateStore} staffActions={{ create: createStaff, remove: removeStaff }} />;
}
