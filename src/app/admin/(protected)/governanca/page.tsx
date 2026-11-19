import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isGovernanceEmail } from "@/lib/adminAuth";
import GovernancaPainel, { type EventoAuditoria } from "@/components/admin/GovernancaPainel";

export default async function GovernancaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!isGovernanceEmail(user?.email)) redirect("/admin/leads");

  const { data: eventosRows } = await supabase
    .from("audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  return <GovernancaPainel eventosIniciais={(eventosRows ?? []) as EventoAuditoria[]} />;
}
