import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { verificarSpam } from "@/lib/antiSpam";
import { registrarEventoServidor } from "@/lib/auditLogServer";

function texto(v: unknown): string {
  return String(v ?? "").trim();
}

function textoOuNull(v: unknown): string | null {
  const t = texto(v);
  return t === "" ? null : t;
}

function dataOuNull(v: unknown): string | null {
  const t = texto(v);
  return t === "" ? null : t;
}

function bool(v: unknown): boolean {
  return v === true || v === "true" || v === "on";
}

export async function POST(req: Request) {
  if (!supabaseAdmin) {
    return NextResponse.json(
      { success: false, error: "Banco de dados ainda não configurado (falta Supabase da Promisse)." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();

    const spam = verificarSpam(body);
    if (spam.bloquear) {
      await registrarEventoServidor({
        action: "spam_bloqueado",
        entityType: "contrato_american_school",
        entityLabel: `${texto(body.responsavelNome) || "(sem nome)"} · ${texto(body.responsavelEmail) || "(sem e-mail)"}`,
        severity: "warning",
        details: { formulario: "contrato_ahs", motivo: spam.motivo },
      });
      // Resposta de sucesso falsa pro bot nao aprender a contornar o honeypot.
      return NextResponse.json({ success: true });
    }

    const responsavelNome = texto(body.responsavelNome);
    const responsavelCpf = texto(body.responsavelCpf);
    const responsavelWhatsapp = texto(body.responsavelWhatsapp);
    const responsavelEmail = texto(body.responsavelEmail);
    const estudanteNome = texto(body.estudanteNome);

    if (!responsavelNome || !responsavelCpf || !responsavelWhatsapp || !responsavelEmail || !estudanteNome) {
      return NextResponse.json({ success: false, error: "Faltam campos obrigatórios." }, { status: 400 });
    }

    const payload = {
      responsavel_nome: responsavelNome,
      responsavel_cpf: responsavelCpf,
      responsavel_rg: textoOuNull(body.responsavelRg),
      responsavel_nacionalidade: textoOuNull(body.responsavelNacionalidade),
      responsavel_estado_civil: textoOuNull(body.responsavelEstadoCivil),
      responsavel_profissao: textoOuNull(body.responsavelProfissao),
      responsavel_endereco: textoOuNull(body.responsavelEndereco),
      responsavel_cidade_uf: textoOuNull(body.responsavelCidadeUf),
      responsavel_cep: textoOuNull(body.responsavelCep),
      responsavel_whatsapp: responsavelWhatsapp,
      responsavel_email: responsavelEmail,

      grau_parentesco_responsavel: textoOuNull(body.grauParentesco),
      declara_poder_familiar: bool(body.declaraPoderFamiliar),
      segundo_responsavel_nome: textoOuNull(body.segundoResponsavelNome),
      segundo_responsavel_cpf: textoOuNull(body.segundoResponsavelCpf),
      segundo_responsavel_rg: textoOuNull(body.segundoResponsavelRg),
      segundo_responsavel_nacionalidade: textoOuNull(body.segundoResponsavelNacionalidade),
      segundo_responsavel_estado_civil: textoOuNull(body.segundoResponsavelEstadoCivil),
      segundo_responsavel_profissao: textoOuNull(body.segundoResponsavelProfissao),
      segundo_responsavel_whatsapp: textoOuNull(body.segundoResponsavelWhatsapp),
      segundo_responsavel_email: textoOuNull(body.segundoResponsavelEmail),

      responsavel_financeiro_diferente: bool(body.responsavelFinanceiroDiferente),
      responsavel_financeiro_nome: textoOuNull(body.responsavelFinanceiroNome),
      responsavel_financeiro_cpf: textoOuNull(body.responsavelFinanceiroCpf),
      responsavel_financeiro_rg: textoOuNull(body.responsavelFinanceiroRg),
      responsavel_financeiro_whatsapp: textoOuNull(body.responsavelFinanceiroWhatsapp),
      responsavel_financeiro_email: textoOuNull(body.responsavelFinanceiroEmail),

      estudante_nome: estudanteNome,
      estudante_nascimento: dataOuNull(body.estudanteNascimento),
      estudante_cpf: textoOuNull(body.estudanteCpf),
      estudante_documento: textoOuNull(body.estudanteDocumento),
      estudante_nacionalidade: textoOuNull(body.estudanteNacionalidade),
      estudante_endereco: textoOuNull(body.estudanteEndereco),
      estudante_cep: textoOuNull(body.estudanteCep),
      estudante_email: textoOuNull(body.estudanteEmail),

      matriculado_escola_regular: body.matriculadoEscolaRegular === "" ? null : bool(body.matriculadoEscolaRegular),
      nome_escola_regular: textoOuNull(body.nomeEscolaRegular),
      serie_atual: textoOuNull(body.serieAtual),
      ultimo_ano_serie_concluido: textoOuNull(body.ultimoAnoSerieConcluido),

      possui_historico_academico: textoOuNull(body.possuiHistoricoAcademico),
      origem_historico_academico: textoOuNull(body.origemHistoricoAcademico),
      detalhamento_creditos: textoOuNull(body.detalhamentoCreditos),

      modalidade_programa: textoOuNull(body.modalidadePrograma),
      grade_ingresso_pretendido: textoOuNull(body.gradeIngressoPretendido),
      ano_letivo_ingresso: textoOuNull(body.anoLetivoIngresso),
      nivel_ingles: textoOuNull(body.nivelIngles),
      interesse_english_support: bool(body.interesseEnglishSupport),
      forma_pagamento: textoOuNull(body.formaPagamento),
      parcelas: body.parcelas ? Number(body.parcelas) : null,

      declara_veracidade: bool(body.declaraVeracidade),
      autoriza_tratamento_dados: bool(body.autorizaTratamentoDados),
      autoriza_transferencia_internacional: bool(body.autorizaTransferenciaInternacional),
      ciencia_itens: Array.isArray(body.cienciaItens) ? body.cienciaItens : null,

      testemunha1_nome: textoOuNull(body.testemunha1Nome),
      testemunha1_cpf: textoOuNull(body.testemunha1Cpf),
      testemunha2_nome: textoOuNull(body.testemunha2Nome),
      testemunha2_cpf: textoOuNull(body.testemunha2Cpf),

      status: "novo",
    };

    const { data, error } = await supabaseAdmin.from("contrato_american_school").insert([payload]).select();

    if (error) {
      console.error("Supabase contrato_american_school insert error:", error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    await registrarEventoServidor({
      action: "contrato_ahs_recebido",
      entityType: "contrato_american_school",
      entityId: data[0].id,
      entityLabel: `${estudanteNome} (responsável: ${responsavelNome})`,
      severity: spam.suspeito ? "warning" : "info",
      details: spam.suspeito
        ? { responsavel_email: responsavelEmail, suspeita_de_spam: spam.motivo }
        : { responsavel_email: responsavelEmail },
    });

    return NextResponse.json({ success: true, id: data[0].id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro desconhecido";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
