"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { registrarEvento } from "@/lib/auditLog";

export interface ContratoAHS {
  id: string;
  created_at: string;
  deleted_at: string | null;
  status: string;

  responsavel_nome: string;
  responsavel_cpf: string;
  responsavel_rg: string | null;
  responsavel_nacionalidade: string | null;
  responsavel_estado_civil: string | null;
  responsavel_profissao: string | null;
  responsavel_endereco: string | null;
  responsavel_cidade_uf: string | null;
  responsavel_cep: string | null;
  responsavel_whatsapp: string;
  responsavel_email: string;

  grau_parentesco_responsavel: string | null;
  declara_poder_familiar: boolean;
  segundo_responsavel_nome: string | null;
  segundo_responsavel_cpf: string | null;
  segundo_responsavel_rg: string | null;
  segundo_responsavel_nacionalidade: string | null;
  segundo_responsavel_estado_civil: string | null;
  segundo_responsavel_profissao: string | null;
  segundo_responsavel_whatsapp: string | null;
  segundo_responsavel_email: string | null;

  responsavel_financeiro_diferente: boolean;
  responsavel_financeiro_nome: string | null;
  responsavel_financeiro_cpf: string | null;
  responsavel_financeiro_rg: string | null;
  responsavel_financeiro_whatsapp: string | null;
  responsavel_financeiro_email: string | null;

  estudante_nome: string;
  estudante_nascimento: string | null;
  estudante_cpf: string | null;
  estudante_documento: string | null;
  estudante_nacionalidade: string | null;
  estudante_endereco: string | null;
  estudante_cep: string | null;
  estudante_email: string | null;

  matriculado_escola_regular: boolean | null;
  nome_escola_regular: string | null;
  serie_atual: string | null;
  ultimo_ano_serie_concluido: string | null;

  possui_creditos_equivalentes: boolean;
  possui_historico_academico: string | null;
  origem_historico_academico: string | null;
  detalhamento_creditos: string | null;

  modalidade_programa: string | null;
  grade_ingresso_pretendido: string | null;
  ano_letivo_ingresso: string | null;
  nivel_ingles: string | null;
  interesse_english_support: boolean;
  data_inicio_pretendida: string | null;
  forma_pagamento: string | null;
  parcelas: number | null;

  declara_veracidade: boolean;
  autoriza_tratamento_dados: boolean;
  autoriza_transferencia_internacional: boolean;
  ciencia_itens: string[] | null;

  testemunha1_nome: string | null;
  testemunha1_cpf: string | null;
  testemunha2_nome: string | null;
  testemunha2_cpf: string | null;
}

const STATUS_OPTIONS: { value: string; label: string; cor: string }[] = [
  { value: "novo", label: "Novo", cor: "var(--red)" },
  { value: "em_analise", label: "Em análise", cor: "var(--orange)" },
  { value: "contrato_gerado", label: "Contrato gerado", cor: "var(--blue)" },
  { value: "concluido", label: "Concluído", cor: "var(--ink)" },
];

function statusInfo(value: string) {
  return STATUS_OPTIONS.find((s) => s.value === value) ?? STATUS_OPTIONS[0];
}

const GRAU_PARENTESCO_LABEL: Record<string, string> = {
  pai: "Pai",
  mae: "Mãe",
  tutor: "Tutor(a) legal",
  avo: "Avô/Avó",
  outro: "Outro",
};

const ORIGEM_HISTORICO_LABEL: Record<string, string> = {
  escola_regular_br: "Escola regular brasileira",
  escola_americana_internacional: "Escola americana ou internacional",
  homeschooling: "Homeschooling",
  outra: "Outra instituição",
};

const MODALIDADE_LABEL: Record<string, string> = {
  elementary: "American Elementary School (Grades 1–5)",
  middle: "American Middle School (Grades 6–8)",
  high: "American High School (Grades 9–12)",
};

function formatData(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatDataHora(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function soDigitos(v: string): string {
  return v.replace(/\D/g, "");
}

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function RestoreIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.8 14.09c-.24.68-1.4 1.32-1.93 1.4-.5.08-1.12.11-1.8-.11-.42-.13-.96-.31-1.65-.6-2.9-1.25-4.79-4.17-4.94-4.36-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.26-.29.58-.36.77-.36h.55c.18 0 .42-.03.65.5.24.57.8 1.98.87 2.12.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.61 2.01 1.11.99 2.05 1.29 2.34 1.44.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.19-.29.38-.24.63-.14.26.1 1.65.78 1.93.92.29.15.48.22.55.34.07.13.07.72-.17 1.4z" />
    </svg>
  );
}

function ChevronIcon({ aberto }: { aberto: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: aberto ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ActionButton({ onClick, href, title, cor, children }: { onClick?: () => void; href?: string; title: string; cor: string; children: React.ReactNode }) {
  const style: React.CSSProperties = {
    width: 30, height: 30, borderRadius: 8, border: `1px solid ${cor}`, background: "#fff", color: cor,
    display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0,
  };
  if (href) {
    return <a href={href} target="_blank" rel="noreferrer" title={title} style={style}>{children}</a>;
  }
  return <button onClick={onClick} title={title} style={style}>{children}</button>;
}

function StatusSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const info = statusInfo(value);
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ fontSize: 12, fontWeight: 700, color: info.cor, background: "#fff", border: `1.5px solid ${info.cor}`, borderRadius: 999, padding: "5px 12px", cursor: "pointer" }}
    >
      {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
  );
}

function Campo({ label, valor }: { label: string; valor: React.ReactNode }) {
  if (valor === null || valor === undefined || valor === "") return null;
  return (
    <div>
      <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--ink-soft)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</div>
      <div style={{ fontSize: 13.5, color: "var(--ink)", marginTop: 2 }}>{valor}</div>
    </div>
  );
}

function GrupoDetalhe({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ fontSize: 12, fontWeight: 800, color: "var(--blue)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>{titulo}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>{children}</div>
    </div>
  );
}

function ContratoCard({
  r, naLixeira, onStatusChange, onDelete, onRestore,
}: {
  r: ContratoAHS;
  naLixeira: boolean;
  onStatusChange: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const numero = soDigitos(r.responsavel_whatsapp);

  return (
    <div className="admin-card" style={{ padding: 18, borderTop: "4px solid var(--blue)", opacity: naLixeira ? 0.75 : 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
        <div>
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)", marginBottom: 4 }}>{formatDataHora(r.created_at)}</div>
          <div style={{ fontWeight: 800, fontSize: 15.5, color: "var(--ink)" }}>{r.estudante_nome}</div>
          <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 2 }}>Responsável: {r.responsavel_nome}</div>
          {naLixeira && r.deleted_at && <div style={{ fontSize: 11, color: "var(--red)", marginTop: 4 }}>Excluído em {formatDataHora(r.deleted_at)}</div>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {!naLixeira && <StatusSelect value={r.status} onChange={(v) => onStatusChange(r.id, v)} />}
          {numero && (
            <ActionButton href={`https://wa.me/55${numero}`} title="Falar no WhatsApp" cor="var(--blue)"><WhatsAppIcon /></ActionButton>
          )}
          {naLixeira ? (
            <ActionButton onClick={() => onRestore(r.id)} title="Restaurar" cor="var(--blue)"><RestoreIcon /></ActionButton>
          ) : (
            <ActionButton onClick={() => onDelete(r.id)} title="Mover para a lixeira" cor="var(--red)"><TrashIcon /></ActionButton>
          )}
          <ActionButton onClick={() => setAberto((v) => !v)} title={aberto ? "Ver menos" : "Ver todos os dados"} cor="var(--ink-soft)"><ChevronIcon aberto={aberto} /></ActionButton>
        </div>
      </div>

      {aberto && (
        <div style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
          <GrupoDetalhe titulo="Responsável legal">
            <Campo label="CPF" valor={r.responsavel_cpf} />
            <Campo label="Grau de parentesco" valor={GRAU_PARENTESCO_LABEL[r.grau_parentesco_responsavel ?? ""] ?? r.grau_parentesco_responsavel} />
            <Campo label="RG" valor={r.responsavel_rg} />
            <Campo label="Nacionalidade" valor={r.responsavel_nacionalidade} />
            <Campo label="Estado civil" valor={r.responsavel_estado_civil} />
            <Campo label="Profissão" valor={r.responsavel_profissao} />
            <Campo label="E-mail" valor={r.responsavel_email} />
            <Campo label="WhatsApp" valor={r.responsavel_whatsapp} />
            <Campo label="Endereço" valor={r.responsavel_endereco} />
            <Campo label="Cidade/UF" valor={r.responsavel_cidade_uf} />
            <Campo label="CEP" valor={r.responsavel_cep} />
            <Campo label="Declara poder familiar" valor={r.declara_poder_familiar ? "Sim" : "Não"} />
            <Campo label="Segundo responsável — nome" valor={r.segundo_responsavel_nome} />
            <Campo label="Segundo responsável — CPF" valor={r.segundo_responsavel_cpf} />
            <Campo label="Segundo responsável — RG" valor={r.segundo_responsavel_rg} />
            <Campo label="Segundo responsável — nacionalidade" valor={r.segundo_responsavel_nacionalidade} />
            <Campo label="Segundo responsável — estado civil" valor={r.segundo_responsavel_estado_civil} />
            <Campo label="Segundo responsável — profissão" valor={r.segundo_responsavel_profissao} />
            <Campo label="Segundo responsável — WhatsApp" valor={r.segundo_responsavel_whatsapp} />
            <Campo label="Segundo responsável — e-mail" valor={r.segundo_responsavel_email} />
          </GrupoDetalhe>

          {r.responsavel_financeiro_diferente && (
            <GrupoDetalhe titulo="Responsável financeiro">
              <Campo label="Nome" valor={r.responsavel_financeiro_nome} />
              <Campo label="CPF" valor={r.responsavel_financeiro_cpf} />
              <Campo label="RG" valor={r.responsavel_financeiro_rg} />
              <Campo label="WhatsApp" valor={r.responsavel_financeiro_whatsapp} />
              <Campo label="E-mail" valor={r.responsavel_financeiro_email} />
            </GrupoDetalhe>
          )}

          <GrupoDetalhe titulo="Estudante">
            <Campo label="Data de nascimento" valor={formatData(r.estudante_nascimento)} />
            <Campo label="CPF" valor={r.estudante_cpf} />
            <Campo label="RG/Documento" valor={r.estudante_documento} />
            <Campo label="Nacionalidade" valor={r.estudante_nacionalidade} />
            <Campo label="E-mail" valor={r.estudante_email} />
            <Campo label="Endereço" valor={r.estudante_endereco} />
            <Campo label="CEP" valor={r.estudante_cep} />
          </GrupoDetalhe>

          <GrupoDetalhe titulo="Histórico escolar">
            <Campo label="Matriculado em escola regular" valor={r.matriculado_escola_regular === null ? "—" : r.matriculado_escola_regular ? "Sim" : "Não"} />
            <Campo label="Instituição atual" valor={r.nome_escola_regular} />
            <Campo label="Série atual" valor={r.serie_atual} />
            <Campo label="Último ano/série concluído" valor={r.ultimo_ano_serie_concluido} />
            <Campo
              label="Possui histórico acadêmico a analisar"
              valor={r.possui_historico_academico === "sim" ? "Sim" : r.possui_historico_academico === "nao" ? "Não" : r.possui_historico_academico === "nao_sei" ? "Não sei informar" : null}
            />
            <Campo label="Origem do histórico" valor={ORIGEM_HISTORICO_LABEL[r.origem_historico_academico ?? ""] ?? r.origem_historico_academico} />
            <Campo label="Detalhamento" valor={r.detalhamento_creditos} />
          </GrupoDetalhe>

          <GrupoDetalhe titulo="Programa">
            <Campo label="Modalidade" valor={MODALIDADE_LABEL[r.modalidade_programa ?? ""] ?? r.modalidade_programa} />
            <Campo label="Grade de ingresso pretendido" valor={r.grade_ingresso_pretendido} />
            <Campo label="Ano letivo de ingresso" valor={r.ano_letivo_ingresso} />
            <Campo label="Nível de inglês" valor={r.nivel_ingles} />
            <Campo label="Interesse no English Support" valor={r.interesse_english_support ? "Sim" : "Não"} />
            <Campo
              label="Forma de pagamento"
              valor={
                r.forma_pagamento === "boleto" ? "Boleto" :
                r.forma_pagamento === "cartao_credito" ? "Cartão de crédito" :
                r.forma_pagamento === "pix" ? "Pix à vista" : r.forma_pagamento
              }
            />
            <Campo label="Parcelas" valor={r.parcelas ? `${r.parcelas}x` : null} />
          </GrupoDetalhe>

          <GrupoDetalhe titulo="Testemunhas">
            <Campo label="Testemunha 1" valor={r.testemunha1_nome} />
            <Campo label="CPF testemunha 1" valor={r.testemunha1_cpf} />
            <Campo label="Testemunha 2" valor={r.testemunha2_nome} />
            <Campo label="CPF testemunha 2" valor={r.testemunha2_cpf} />
          </GrupoDetalhe>

          <GrupoDetalhe titulo="Declarações e consentimentos">
            <Campo label="Veracidade das informações" valor={r.declara_veracidade ? "Confirmado" : "—"} />
            <Campo label="Tratamento de dados (LGPD)" valor={r.autoriza_tratamento_dados ? "Autorizado" : "—"} />
            <Campo label="Transferência internacional à AEI" valor={r.autoriza_transferencia_internacional ? "Autorizado" : "—"} />
          </GrupoDetalhe>

          {r.ciencia_itens && r.ciencia_itens.length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: "var(--blue)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Itens de ciência confirmados</div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.6 }}>
                {r.ciencia_itens.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const LINK_FORMULARIO = "https://promiseenglish.com/contrato-american-school";

const MENSAGEM_CLIENTE = `Olá! Aqui é da equipe Promise English.

Para darmos continuidade à sua matrícula no programa de American School, precisamos que você preencha um formulário rápido (leva cerca de 10 minutos) com os dados do responsável legal, do estudante e algumas declarações necessárias.

Assim que você enviar, vamos usar essas informações para preparar o seu contrato. Nossa equipe entra em contato por aqui mesmo ou pelo e-mail informado para os próximos passos.

Preencha pelo link abaixo:
${LINK_FORMULARIO}

Qualquer dúvida durante o preenchimento, é só chamar.`;

function CopyButton({ texto, label }: { texto: string; label: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.prompt("Copie manualmente (Ctrl+C):", texto);
    }
  }

  return (
    <button
      onClick={copiar}
      style={{
        fontSize: 12.5,
        fontWeight: 700,
        padding: "8px 16px",
        borderRadius: 999,
        border: `1px solid ${copiado ? "var(--blue)" : "var(--line)"}`,
        background: copiado ? "var(--blue)" : "#fff",
        color: copiado ? "#fff" : "var(--ink-soft)",
        cursor: "pointer",
        whiteSpace: "nowrap",
      }}
    >
      {copiado ? "Copiado!" : label}
    </button>
  );
}

function MensagemParaCliente() {
  return (
    <div className="admin-card" style={{ padding: 20, marginBottom: 24, borderLeft: "4px solid var(--blue)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: "var(--ink)" }}>Mensagem para enviar ao cliente</div>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 2 }}>Copie e cole no WhatsApp ou e-mail — já explica o processo e traz o link do formulário.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <CopyButton texto={LINK_FORMULARIO} label="Copiar só o link" />
          <CopyButton texto={MENSAGEM_CLIENTE} label="Copiar mensagem completa" />
        </div>
      </div>
      <div style={{ background: "var(--tint)", borderRadius: 10, padding: "14px 16px", fontSize: 13.5, color: "var(--ink)", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
        {MENSAGEM_CLIENTE}
      </div>
    </div>
  );
}

export default function ContratosPainel({ respostasIniciais }: { respostasIniciais: ContratoAHS[] }) {
  const [respostas, setRespostas] = useState(respostasIniciais);
  const [aba, setAba] = useState<"ativos" | "lixeira">("ativos");

  const ativas = useMemo(() => respostas.filter((r) => !r.deleted_at), [respostas]);
  const naLixeira = useMemo(() => respostas.filter((r) => r.deleted_at), [respostas]);
  const visiveis = aba === "ativos" ? ativas : naLixeira;

  const contagemPorStatus = useMemo(() => {
    const c: Record<string, number> = { novo: 0, em_analise: 0, contrato_gerado: 0, concluido: 0 };
    for (const r of ativas) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, [ativas]);

  async function atualizarStatus(id: string, status: string) {
    const alvo = respostas.find((r) => r.id === id);
    setRespostas((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    const supabase = createClient();
    await supabase.from("contrato_american_school").update({ status }).eq("id", id);
    registrarEvento({
      action: "contrato_ahs_status_alterado",
      entityType: "contrato_american_school",
      entityId: id,
      entityLabel: alvo?.estudante_nome,
      details: { de: alvo?.status, para: status },
    });
  }

  async function excluir(id: string) {
    const alvo = respostas.find((r) => r.id === id);
    if (!window.confirm("Mover este formulário para a lixeira? Você pode restaurá-lo depois, a qualquer momento.")) return;
    const agora = new Date().toISOString();
    setRespostas((prev) => prev.map((r) => (r.id === id ? { ...r, deleted_at: agora } : r)));
    const supabase = createClient();
    await supabase.from("contrato_american_school").update({ deleted_at: agora }).eq("id", id);
    registrarEvento({ action: "contrato_ahs_excluido", entityType: "contrato_american_school", entityId: id, entityLabel: alvo?.estudante_nome, severity: "warning" });
  }

  async function restaurar(id: string) {
    const alvo = respostas.find((r) => r.id === id);
    setRespostas((prev) => prev.map((r) => (r.id === id ? { ...r, deleted_at: null } : r)));
    const supabase = createClient();
    await supabase.from("contrato_american_school").update({ deleted_at: null }).eq("id", id);
    registrarEvento({ action: "contrato_ahs_restaurado", entityType: "contrato_american_school", entityId: id, entityLabel: alvo?.estudante_nome });
  }

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: "var(--ink)", margin: "0 0 6px" }}>Contratos — American School</h1>
        <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-soft)", maxWidth: 640 }}>
          Respostas do formulário enviado ao cliente para coletar as variáveis necessárias para redigir o contrato.
          Clique na seta de cada cartão para ver todos os dados preenchidos.
        </p>
      </div>

      <MensagemParaCliente />

      {aba === "ativos" && (
        <div className="admin-stats-row" style={{ marginBottom: 24 }}>
          {STATUS_OPTIONS.map((s) => (
            <div key={s.value} className="admin-stat-tile" style={{ ["--stat-cor" as string]: s.cor }}>
              <div className="admin-stat-valor">{contagemPorStatus[s.value] ?? 0}</div>
              <div className="admin-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 24, borderBottom: "1px solid var(--line)" }}>
        <button
          onClick={() => setAba("ativos")}
          style={{ padding: "10px 4px", marginBottom: -1, border: "none", borderBottom: aba === "ativos" ? "2px solid var(--blue)" : "2px solid transparent", background: "transparent", color: aba === "ativos" ? "var(--blue)" : "var(--ink-soft)", fontWeight: 700, fontSize: 13.5, cursor: "pointer" }}
        >
          Ativos
        </button>
        <button
          onClick={() => setAba("lixeira")}
          style={{ padding: "10px 4px", marginBottom: -1, border: "none", borderBottom: aba === "lixeira" ? "2px solid var(--blue)" : "2px solid transparent", background: "transparent", color: aba === "lixeira" ? "var(--blue)" : "var(--ink-soft)", fontWeight: 700, fontSize: 13.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
        >
          <TrashIcon /> Lixeira {naLixeira.length > 0 && `(${naLixeira.length})`}
        </button>
      </div>

      {aba === "lixeira" && naLixeira.length > 0 && (
        <div style={{ marginBottom: 20, fontSize: 12.5, color: "var(--ink-soft)", background: "var(--tint)", borderRadius: 10, padding: "10px 14px" }}>
          Itens aqui não aparecem na lista principal, mas nada foi apagado de verdade — clique em restaurar a qualquer momento.
        </div>
      )}

      {visiveis.length === 0 ? (
        <div className="admin-card" style={{ padding: 24, textAlign: "center", color: "var(--ink-soft)", fontSize: 13.5 }}>
          {aba === "ativos" ? "Nenhum formulário recebido ainda." : "A lixeira está vazia."}
        </div>
      ) : (
        <div className="admin-cards-grid">
          {visiveis.map((r) => (
            <ContratoCard key={r.id} r={r} naLixeira={aba === "lixeira"} onStatusChange={atualizarStatus} onDelete={excluir} onRestore={restaurar} />
          ))}
        </div>
      )}
    </div>
  );
}
