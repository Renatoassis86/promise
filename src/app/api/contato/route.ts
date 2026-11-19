import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { verificarSpam } from "@/lib/antiSpam";
import { registrarEventoServidor } from "@/lib/auditLogServer";

export async function POST(req: Request) {
  if (!supabaseAdmin) {
    return NextResponse.json(
      { success: false, error: "Banco de dados ainda não configurado (falta Supabase da Promisse)." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const nome = String(body.nome || "").trim();
    const email = String(body.email || "").trim();

    const spam = verificarSpam(body);
    if (spam.bloquear) {
      await registrarEventoServidor({
        action: "spam_bloqueado",
        entityType: "contato_geral",
        entityLabel: `${nome || "(sem nome)"} · ${email || "(sem e-mail)"}`,
        severity: "warning",
        details: { formulario: "contato", motivo: spam.motivo },
      });
      return NextResponse.json({ success: true });
    }

    const payload = {
      nome,
      email,
      whatsapp: String(body.whatsapp || "").trim(),
      mensagem: String(body.mensagem || "").trim(),
      status: "novo",
    };

    const { data, error } = await supabaseAdmin.from("contatos_gerais").insert([payload]).select();

    if (error) {
      console.error("Supabase contato insert error:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    await registrarEventoServidor({
      action: "lead_criado",
      entityType: "contato_geral",
      entityId: data[0].id,
      entityLabel: nome,
      severity: spam.suspeito ? "warning" : "info",
      details: spam.suspeito ? { email, suspeita_de_spam: spam.motivo } : { email },
    });

    return NextResponse.json({ success: true, contato: data[0] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro desconhecido";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
