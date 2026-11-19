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
    const { tipo, ...rest } = body;

    if (!tipo || !["schools", "learners", "professionals"].includes(tipo)) {
      return NextResponse.json({ success: false, error: "Tipo de matrícula inválido." }, { status: 400 });
    }

    const nome = String(rest.nome || "").trim();
    const email = String(rest.email || "").trim();

    const spam = verificarSpam(rest);
    if (spam.bloquear) {
      await registrarEventoServidor({
        action: "spam_bloqueado",
        entityType: "pre_matricula",
        entityLabel: `${nome || "(sem nome)"} · ${email || "(sem e-mail)"}`,
        severity: "warning",
        details: { formulario: "matricula", tipo, motivo: spam.motivo },
      });
      // Resposta de sucesso falsa pro bot nao aprender a contornar o honeypot;
      // nada e gravado no banco.
      return NextResponse.json({ success: true });
    }

    const payload = {
      tipo,
      nome,
      cargo: String(rest.cargo || "").trim(),
      empresa: String(rest.empresa || "").trim(),
      cidade: String(rest.cidade || "").trim(),
      email,
      whatsapp: String(rest.whatsapp || "").trim(),
      idade: String(rest.idade || "").trim(),
      modalidade: String(rest.modalidade || "").trim(),
      objetivo: String(rest.objetivo || "").trim(),
      tempo_experiencia: String(rest.tempo_experiencia || "").trim(),
      mensagem: String(rest.mensagem || "").trim(),
      status: "novo",
    };

    const { data, error } = await supabaseAdmin.from("pre_matriculas").insert([payload]).select();

    if (error) {
      console.error("Supabase matricula insert error:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    await registrarEventoServidor({
      action: "lead_criado",
      entityType: "pre_matricula",
      entityId: data[0].id,
      entityLabel: `${nome} · ${tipo}`,
      severity: spam.suspeito ? "warning" : "info",
      details: spam.suspeito ? { tipo, email, suspeita_de_spam: spam.motivo } : { tipo, email },
    });

    return NextResponse.json({ success: true, matricula: data[0] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro desconhecido";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
