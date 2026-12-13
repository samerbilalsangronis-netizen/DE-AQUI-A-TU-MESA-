import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function POST(request: NextRequest) {
  if (isSupabaseConfigured) {
    const supabase = await getSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const res = NextResponse.redirect(new URL("/login", request.url), { status: 303 });
  res.cookies.delete("dam-demo-panel");
  res.cookies.delete("dam-demo-driver");
  res.cookies.delete("dam-demo-admin");
  return res;
}
