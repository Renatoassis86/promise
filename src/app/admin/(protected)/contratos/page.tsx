import { createClient } from "@/lib/supabase/server";
import ContratosPainel, { type ContratoAHS } from "@/components/admin/ContratosPainel";

export default async function ContratosPage() {
  const supabase = await createClient();

  const { data: respostasRows } = await supabase
    .from("contrato_american_school")
    .select("*")
    .order("created_at", { ascending: false });

  return <ContratosPainel respostasIniciais={(respostasRows ?? []) as ContratoAHS[]} />;
}
