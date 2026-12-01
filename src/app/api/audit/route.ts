import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { isAdminEmail } from "@/lib/adminAuth";
import { registrarEventoServidor } from "@/lib/auditLogServer";

// Acoes que exigem sessao admin valida no cookie (vindas do painel ja logado).
const ACOES_COM_SESSAO = new Set([
  "status_alterado", "lead_editado", "lead_excluido", "lead_restaurado",
  "contrato_ahs_status_alterado", "contrato_ahs_excluido", "contrato_ahs_restaurado",
]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    // Falha de login: nunca ha sessao (foi isso que falhou). Registra mesmo
    // assim, com o e-mail tentado, pra alertar sobre possiveis tentativas de
    // invasao -- esse e exatamente o cenario que mais importa monitorar.
    if (action === "login_falhou") {
      await registrarEventoServidor({
        actorEmail: typeof body.entityLabel === "string" ? body.entityLabel : null,
        action: "login_falhou",
        entityType: "auth",
        severity: "critical",
        details: body.details,
      });
      return NextResponse.json({ success: true });
    }

    // Login bem-sucedido: o cliente manda o access_token que acabou de
    // receber do signInWithPassword, verificado aqui direto (evita corrida
    // com o cookie ainda nao propagado).
    if (action === "login") {
      const token = body.accessToken;
      if (!token || !supabaseAdmin) {
        return NextResponse.json({ success: false, error: "Token ausente." }, { status: 400 });
      }
      const { data, error } = await supabaseAdmin.auth.getUser(token);
      if (error || !data.user || !isAdminEmail(data.user.email)) {
        return NextResponse.json({ success: false, error: "Não autorizado." }, { status: 401 });
      }
      await registrarEventoServidor({
        actorEmail: data.user.email,
        action: "login",
        entityType: "auth",
        severity: "info",
      });
      return NextResponse.json({ success: true });
    }

    // Demais acoes: exige sessao admin valida via cookie.
    if (!ACOES_COM_SESSAO.has(action)) {
      return NextResponse.json({ success: false, error: "Ação inválida." }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !isAdminEmail(user.email)) {
      return NextResponse.json({ success: false, error: "Não autorizado." }, { status: 401 });
    }

    await registrarEventoServidor({
      actorEmail: user.email,
      action,
      entityType: body.entityType,
      entityId: body.entityId,
      entityLabel: body.entityLabel,
      details: body.details,
      severity: body.severity,
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro desconhecido";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
