"use client";

import { useState } from "react";

const CIENCIA_ITENS = [
  "Declaro estar ciente de que a duração do programa será determinada de acordo com a série de ingresso, o aproveitamento de estudos e créditos anteriores e os requisitos acadêmicos estabelecidos pela instituição parceira. A conclusão do programa estará condicionada ao cumprimento integral dos requisitos aplicáveis.",
  "Entendo que a média mínima para aprovação em cada disciplina é de 70%.",
  "Declaro estar ciente de que os requisitos de proficiência em língua inglesa variam de acordo com o programa contratado e a etapa acadêmica do estudante, podendo ser necessárias avaliações de nivelamento e recomendações complementares para o desenvolvimento linguístico.",
  "Entendo que a participação no programa não garante admissão em universidades, bolsas ou reconhecimento automático do diploma no Brasil.",
  "Entendo que não é permitido o uso de Inteligência Artificial para produzir atividades acadêmicas que devam representar minha própria autoria (ou a do estudante).",
  "Entendo que o programa, por si só, não substitui a obrigação legal de manter o estudante matriculado em escola regular no Brasil durante a idade escolar obrigatória, quando aplicável.",
];

const GRADES_POR_MODALIDADE: Record<string, string[]> = {
  elementary: ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5"],
  middle: ["Grade 6", "Grade 7", "Grade 8"],
  high: ["Grade 9", "Grade 10", "Grade 11", "Grade 12"],
};

const ANO_ATUAL = new Date().getFullYear();
const ANOS_LETIVOS = [ANO_ATUAL, ANO_ATUAL + 1, ANO_ATUAL + 2, ANO_ATUAL + 3];

interface FormState {
  responsavelNome: string; responsavelCpf: string; responsavelRg: string; responsavelNacionalidade: string;
  responsavelEstadoCivil: string; responsavelProfissao: string; responsavelEndereco: string; responsavelCidadeUf: string;
  responsavelCep: string; responsavelWhatsapp: string; responsavelEmail: string;
  grauParentesco: string;
  declaraPoderFamiliar: boolean;
  possuiSegundoResponsavel: boolean;
  segundoResponsavelNome: string; segundoResponsavelCpf: string; segundoResponsavelRg: string;
  segundoResponsavelNacionalidade: string; segundoResponsavelEstadoCivil: string; segundoResponsavelProfissao: string;
  segundoResponsavelWhatsapp: string; segundoResponsavelEmail: string;
  responsavelFinanceiroDiferente: boolean;
  responsavelFinanceiroNome: string; responsavelFinanceiroCpf: string; responsavelFinanceiroRg: string;
  responsavelFinanceiroWhatsapp: string; responsavelFinanceiroEmail: string;
  estudanteNome: string; estudanteNascimento: string; estudanteCpf: string; estudanteDocumento: string;
  estudanteNacionalidade: string; estudanteEndereco: string; estudanteCep: string; estudanteEmail: string;
  matriculadoEscolaRegular: string; nomeEscolaRegular: string; serieAtual: string;
  ultimoAnoSerieConcluido: string;
  possuiHistoricoAcademico: string; origemHistoricoAcademico: string; detalhamentoCreditos: string;
  modalidadePrograma: string; gradeIngressoPretendido: string; anoLetivoIngresso: string;
  nivelIngles: string; interesseEnglishSupport: boolean;
  formaPagamento: string; parcelas: string;
  declaraVeracidade: boolean; autorizaTratamentoDados: boolean; autorizaTransferenciaInternacional: boolean;
  testemunha1Nome: string; testemunha1Cpf: string; testemunha2Nome: string; testemunha2Cpf: string;
}

const INICIAL: FormState = {
  responsavelNome: "", responsavelCpf: "", responsavelRg: "", responsavelNacionalidade: "",
  responsavelEstadoCivil: "", responsavelProfissao: "", responsavelEndereco: "", responsavelCidadeUf: "",
  responsavelCep: "", responsavelWhatsapp: "", responsavelEmail: "",
  grauParentesco: "",
  declaraPoderFamiliar: false,
  possuiSegundoResponsavel: false,
  segundoResponsavelNome: "", segundoResponsavelCpf: "", segundoResponsavelRg: "",
  segundoResponsavelNacionalidade: "", segundoResponsavelEstadoCivil: "", segundoResponsavelProfissao: "",
  segundoResponsavelWhatsapp: "", segundoResponsavelEmail: "",
  responsavelFinanceiroDiferente: false,
  responsavelFinanceiroNome: "", responsavelFinanceiroCpf: "", responsavelFinanceiroRg: "",
  responsavelFinanceiroWhatsapp: "", responsavelFinanceiroEmail: "",
  estudanteNome: "", estudanteNascimento: "", estudanteCpf: "", estudanteDocumento: "",
  estudanteNacionalidade: "", estudanteEndereco: "", estudanteCep: "", estudanteEmail: "",
  matriculadoEscolaRegular: "", nomeEscolaRegular: "", serieAtual: "",
  ultimoAnoSerieConcluido: "",
  possuiHistoricoAcademico: "", origemHistoricoAcademico: "", detalhamentoCreditos: "",
  modalidadePrograma: "", gradeIngressoPretendido: "", anoLetivoIngresso: "",
  nivelIngles: "", interesseEnglishSupport: false,
  formaPagamento: "", parcelas: "",
  declaraVeracidade: false, autorizaTratamentoDados: false, autorizaTransferenciaInternacional: false,
  testemunha1Nome: "", testemunha1Cpf: "", testemunha2Nome: "", testemunha2Cpf: "",
};

function SectionTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "36px 0 18px" }}>
      <span style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--red)", color: "#fff", fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {n}
      </span>
      <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "var(--ink)" }}>{children}</h2>
    </div>
  );
}

function CheckboxField({ checked, onChange, children, required }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; required?: boolean }) {
  return (
    <label style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer", padding: "10px 0" }}>
      <input
        type="checkbox"
        required={required}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ marginTop: 3, width: 16, height: 16, flexShrink: 0, accentColor: "var(--red)" }}
      />
      <span style={{ fontSize: 13.5, lineHeight: 1.5, color: "var(--ink)" }}>{children}</span>
    </label>
  );
}

export default function ContratoAmericanSchoolForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [erro, setErro] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(INICIAL);
  const [cienciaMarcados, setCienciaMarcados] = useState<boolean[]>(() => CIENCIA_ITENS.map(() => false));
  const [honeypot, setHoneypot] = useState("");
  const [startedAt] = useState(() => Date.now());

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const todaCienciaMarcada = cienciaMarcados.every(Boolean);
  const gradesDisponiveis = form.modalidadePrograma ? GRADES_POR_MODALIDADE[form.modalidadePrograma] ?? [] : [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!todaCienciaMarcada) {
      setErro("Marque todos os itens da seção \"Ciência e aceitação\" antes de enviar.");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/contrato-ahs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          cienciaItens: CIENCIA_ITENS,
          website: honeypot,
          tempoPreenchimentoMs: Date.now() - startedAt,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus("ok");
      } else {
        setErro(data.error || "Não foi possível enviar. Tenta de novo em alguns instantes.");
        setStatus("error");
      }
    } catch {
      setErro("Não foi possível enviar. Verifique sua conexão e tente novamente.");
      setStatus("error");
    }
  }

  if (status === "ok") {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--tint)", padding: 24 }}>
        <div style={{ maxWidth: 480, width: "100%", background: "#fff", borderRadius: 18, padding: "48px 36px", textAlign: "center", border: "1px solid var(--line)" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--tint)", color: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 28 }}>
            ✓
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: "var(--ink)", margin: "0 0 10px" }}>Recebemos suas informações.</h1>
          <p style={{ margin: 0, fontSize: 14.5, color: "var(--ink-soft)", lineHeight: 1.6 }}>
            Obrigado por preencher o formulário. A equipe da Promise English vai usar esses dados para preparar o contrato
            e entra em contato em breve pelo WhatsApp ou e-mail informado.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--tint)", padding: "40px 16px 80px" }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: "var(--ink)" }}>Promise English</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--ink)", margin: "10px 0 8px" }}>
            Formulário de Contrato — American School
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: "var(--ink-soft)", maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>
            Preencha com atenção os dados abaixo. Eles serão usados para preparar o contrato de participação no programa.
            Leva cerca de 10 minutos.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ background: "#fff", border: "1px solid var(--line)", borderRadius: 18, padding: "32px 28px" }}>
          {/* Honeypot anti-spam: invisivel pra gente de verdade, bots preenchem. */}
          <div aria-hidden="true" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
            <label htmlFor="website">Deixe este campo em branco</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </div>

          <SectionTitle n={1}>Responsável legal</SectionTitle>
          <div className="grid-mobile-1" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 18 }}>
            <div className="field"><label>Nome completo</label><input required value={form.responsavelNome} onChange={(e) => set("responsavelNome", e.target.value)} /></div>
            <div className="field"><label>CPF</label><input required value={form.responsavelCpf} onChange={(e) => set("responsavelCpf", e.target.value)} placeholder="000.000.000-00" /></div>
            <div className="field">
              <label>Grau de parentesco com o estudante</label>
              <select value={form.grauParentesco} onChange={(e) => set("grauParentesco", e.target.value)} required>
                <option value="" disabled>Selecione</option>
                <option value="pai">Pai</option>
                <option value="mae">Mãe</option>
                <option value="tutor">Tutor(a) legal</option>
                <option value="avo">Avô/Avó</option>
                <option value="outro">Outro</option>
              </select>
            </div>
            <div className="field"><label>RG</label><input value={form.responsavelRg} onChange={(e) => set("responsavelRg", e.target.value)} /></div>
            <div className="field"><label>Nacionalidade</label><input value={form.responsavelNacionalidade} onChange={(e) => set("responsavelNacionalidade", e.target.value)} placeholder="Brasileira" /></div>
            <div className="field"><label>Estado civil</label><input value={form.responsavelEstadoCivil} onChange={(e) => set("responsavelEstadoCivil", e.target.value)} /></div>
            <div className="field"><label>Profissão</label><input value={form.responsavelProfissao} onChange={(e) => set("responsavelProfissao", e.target.value)} /></div>
            <div className="field" style={{ gridColumn: "1 / -1" }}><label>Endereço completo</label><input value={form.responsavelEndereco} onChange={(e) => set("responsavelEndereco", e.target.value)} placeholder="Rua, número, complemento, bairro" /></div>
            <div className="field"><label>Cidade/Estado</label><input value={form.responsavelCidadeUf} onChange={(e) => set("responsavelCidadeUf", e.target.value)} placeholder="João Pessoa/PB" /></div>
            <div className="field"><label>CEP</label><input value={form.responsavelCep} onChange={(e) => set("responsavelCep", e.target.value)} /></div>
            <div className="field"><label>WhatsApp</label><input required value={form.responsavelWhatsapp} onChange={(e) => set("responsavelWhatsapp", e.target.value)} placeholder="(00) 00000-0000" /></div>
            <div className="field"><label>E-mail</label><input required type="email" value={form.responsavelEmail} onChange={(e) => set("responsavelEmail", e.target.value)} /></div>
          </div>

          <div style={{ marginTop: 18 }}>
            <CheckboxField checked={form.declaraPoderFamiliar} onChange={(v) => set("declaraPoderFamiliar", v)} required>
              Declaro possuir poder familiar/guarda legal sobre o estudante, sem impedimento judicial para firmar este contrato em seu nome.
            </CheckboxField>
            <div style={{ marginTop: 10 }}>
              <CheckboxField checked={form.possuiSegundoResponsavel} onChange={(v) => set("possuiSegundoResponsavel", v)}>
                Há um segundo responsável legal pelo estudante que também assinará o contrato (ex.: outro pai/mãe ou tutor).
              </CheckboxField>
            </div>
            {form.possuiSegundoResponsavel && (
              <div className="grid-mobile-1" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 18, marginTop: 10 }}>
                <div className="field"><label>Nome completo</label><input required value={form.segundoResponsavelNome} onChange={(e) => set("segundoResponsavelNome", e.target.value)} /></div>
                <div className="field"><label>CPF</label><input required value={form.segundoResponsavelCpf} onChange={(e) => set("segundoResponsavelCpf", e.target.value)} placeholder="000.000.000-00" /></div>
                <div className="field"><label>RG</label><input value={form.segundoResponsavelRg} onChange={(e) => set("segundoResponsavelRg", e.target.value)} /></div>
                <div className="field"><label>Nacionalidade</label><input value={form.segundoResponsavelNacionalidade} onChange={(e) => set("segundoResponsavelNacionalidade", e.target.value)} placeholder="Brasileira" /></div>
                <div className="field"><label>Estado civil</label><input value={form.segundoResponsavelEstadoCivil} onChange={(e) => set("segundoResponsavelEstadoCivil", e.target.value)} /></div>
                <div className="field"><label>Profissão</label><input value={form.segundoResponsavelProfissao} onChange={(e) => set("segundoResponsavelProfissao", e.target.value)} /></div>
                <div className="field"><label>WhatsApp</label><input value={form.segundoResponsavelWhatsapp} onChange={(e) => set("segundoResponsavelWhatsapp", e.target.value)} placeholder="(00) 00000-0000" /></div>
                <div className="field"><label>E-mail</label><input type="email" value={form.segundoResponsavelEmail} onChange={(e) => set("segundoResponsavelEmail", e.target.value)} /></div>
              </div>
            )}
          </div>

          <SectionTitle n={2}>Responsável financeiro</SectionTitle>
          <CheckboxField checked={form.responsavelFinanceiroDiferente} onChange={(v) => set("responsavelFinanceiroDiferente", v)}>
            Quem paga pelo programa (responsável financeiro) é uma pessoa diferente do responsável legal informado acima.
          </CheckboxField>
          {form.responsavelFinanceiroDiferente && (
            <div className="grid-mobile-1" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 18, marginTop: 10 }}>
              <div className="field"><label>Nome completo</label><input required value={form.responsavelFinanceiroNome} onChange={(e) => set("responsavelFinanceiroNome", e.target.value)} /></div>
              <div className="field"><label>CPF</label><input required value={form.responsavelFinanceiroCpf} onChange={(e) => set("responsavelFinanceiroCpf", e.target.value)} placeholder="000.000.000-00" /></div>
              <div className="field"><label>RG</label><input value={form.responsavelFinanceiroRg} onChange={(e) => set("responsavelFinanceiroRg", e.target.value)} /></div>
              <div className="field"><label>WhatsApp</label><input value={form.responsavelFinanceiroWhatsapp} onChange={(e) => set("responsavelFinanceiroWhatsapp", e.target.value)} placeholder="(00) 00000-0000" /></div>
              <div className="field" style={{ gridColumn: "1 / -1" }}><label>E-mail</label><input type="email" value={form.responsavelFinanceiroEmail} onChange={(e) => set("responsavelFinanceiroEmail", e.target.value)} /></div>
            </div>
          )}

          <SectionTitle n={3}>Estudante</SectionTitle>
          <div className="grid-mobile-1" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 18 }}>
            <div className="field"><label>Nome completo</label><input required value={form.estudanteNome} onChange={(e) => set("estudanteNome", e.target.value)} /></div>
            <div className="field"><label>Data de nascimento</label><input type="date" value={form.estudanteNascimento} onChange={(e) => set("estudanteNascimento", e.target.value)} /></div>
            <div className="field"><label>CPF</label><input value={form.estudanteCpf} onChange={(e) => set("estudanteCpf", e.target.value)} /></div>
            <div className="field"><label>RG/Documento</label><input value={form.estudanteDocumento} onChange={(e) => set("estudanteDocumento", e.target.value)} /></div>
            <div className="field"><label>Nacionalidade</label><input value={form.estudanteNacionalidade} onChange={(e) => set("estudanteNacionalidade", e.target.value)} placeholder="Brasileira" /></div>
            <div className="field"><label>E-mail (se tiver)</label><input type="email" value={form.estudanteEmail} onChange={(e) => set("estudanteEmail", e.target.value)} /></div>
            <div className="field" style={{ gridColumn: "1 / -1" }}><label>Endereço (se diferente do responsável)</label><input value={form.estudanteEndereco} onChange={(e) => set("estudanteEndereco", e.target.value)} /></div>
            <div className="field"><label>CEP (se diferente)</label><input value={form.estudanteCep} onChange={(e) => set("estudanteCep", e.target.value)} /></div>
          </div>

          <SectionTitle n={4}>Histórico escolar</SectionTitle>
          <div className="field">
            <label>O estudante está atualmente matriculado em escola regular no Brasil?</label>
            <select value={form.matriculadoEscolaRegular} onChange={(e) => set("matriculadoEscolaRegular", e.target.value)} required>
              <option value="" disabled>Selecione</option>
              <option value="true">Sim</option>
              <option value="false">Não</option>
            </select>
          </div>
          {form.matriculadoEscolaRegular === "true" && (
            <div className="grid-mobile-1" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 18, marginTop: 14 }}>
              <div className="field"><label>Nome da instituição de ensino</label><input value={form.nomeEscolaRegular} onChange={(e) => set("nomeEscolaRegular", e.target.value)} placeholder="Nome da escola" /></div>
              <div className="field"><label>Série atual</label><input value={form.serieAtual} onChange={(e) => set("serieAtual", e.target.value)} placeholder="Ex.: 9º ano" /></div>
            </div>
          )}
          <div className="field" style={{ marginTop: 14 }}>
            <label>Último ano/série concluído</label>
            <input required value={form.ultimoAnoSerieConcluido} onChange={(e) => set("ultimoAnoSerieConcluido", e.target.value)} placeholder="Ex.: 9º ano" />
          </div>

          <div style={{ marginTop: 22 }}>
            <div className="field">
              <label>O estudante possui histórico acadêmico anterior que deverá ser analisado para eventual aproveitamento de estudos ou créditos?</label>
              <select value={form.possuiHistoricoAcademico} onChange={(e) => set("possuiHistoricoAcademico", e.target.value)} required>
                <option value="" disabled>Selecione</option>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
                <option value="nao_sei">Não sei informar</option>
              </select>
            </div>
            {form.possuiHistoricoAcademico === "sim" && (
              <>
                <div className="field" style={{ marginTop: 14 }}>
                  <label>Origem do histórico acadêmico</label>
                  <select value={form.origemHistoricoAcademico} onChange={(e) => set("origemHistoricoAcademico", e.target.value)}>
                    <option value="" disabled>Selecione</option>
                    <option value="escola_regular_br">Escola regular brasileira</option>
                    <option value="escola_americana_internacional">Escola americana ou internacional</option>
                    <option value="homeschooling">Homeschooling</option>
                    <option value="outra">Outra instituição</option>
                  </select>
                </div>
                <div className="field" style={{ marginTop: 14 }}>
                  <label>Conte um pouco sobre esse histórico</label>
                  <textarea
                    rows={3}
                    value={form.detalhamentoCreditos}
                    onChange={(e) => set("detalhamentoCreditos", e.target.value)}
                    placeholder="Instituição/currículo cursado, período, disciplinas já concluídas, se há comprovante disponível..."
                  />
                </div>
              </>
            )}
          </div>

          <SectionTitle n={5}>Programa</SectionTitle>
          <div className="field">
            <label>Modalidade do programa contratado</label>
            <select
              value={form.modalidadePrograma}
              onChange={(e) => { set("modalidadePrograma", e.target.value); set("gradeIngressoPretendido", ""); }}
              required
            >
              <option value="" disabled>Selecione</option>
              <option value="elementary">American Elementary School — Grades 1–5</option>
              <option value="middle">American Middle School — Grades 6–8</option>
              <option value="high">American High School — Grades 9–12</option>
            </select>
          </div>
          <div className="grid-mobile-1" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 18, marginTop: 14 }}>
            <div className="field">
              <label>Grade de ingresso pretendido</label>
              <select value={form.gradeIngressoPretendido} onChange={(e) => set("gradeIngressoPretendido", e.target.value)} required disabled={!form.modalidadePrograma}>
                <option value="" disabled>Selecione</option>
                {gradesDisponiveis.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Ano letivo de ingresso</label>
              <select value={form.anoLetivoIngresso} onChange={(e) => set("anoLetivoIngresso", e.target.value)}>
                <option value="">Selecione</option>
                {ANOS_LETIVOS.map((ano) => <option key={ano} value={ano}>{ano}</option>)}
              </select>
            </div>
          </div>
          <p style={{ margin: "10px 0 0", fontSize: 12.5, color: "var(--ink-soft)" }}>
            O placement definitivo estará sujeito à análise acadêmica da Promise American School.
          </p>

          <div className="grid-mobile-1" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 18, marginTop: 22 }}>
            <div className="field">
              <label>Nível de inglês do estudante</label>
              <select value={form.nivelIngles} onChange={(e) => set("nivelIngles", e.target.value)}>
                <option value="">Ainda não sei / não testado</option>
                <option value="A1">A1</option>
                <option value="A2">A2</option>
                <option value="B1">B1</option>
                <option value="B2">B2</option>
                <option value="C1">C1</option>
                <option value="C2">C2</option>
              </select>
            </div>
            <div className="field">
              <label>Forma de pagamento</label>
              <select value={form.formaPagamento} onChange={(e) => set("formaPagamento", e.target.value)} required>
                <option value="" disabled>Selecione</option>
                <option value="boleto">Boleto</option>
                <option value="cartao_credito">Cartão de crédito</option>
                <option value="pix">Pix à vista</option>
              </select>
            </div>
            {form.formaPagamento === "cartao_credito" && (
              <div className="field">
                <label>Em quantas vezes</label>
                <select value={form.parcelas} onChange={(e) => set("parcelas", e.target.value)}>
                  <option value="">Selecione</option>
                  {Array.from({ length: 10 }, (_, i) => i + 2).map((n) => (
                    <option key={n} value={n}>{n}x</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div style={{ marginTop: 10 }}>
            <CheckboxField checked={form.interesseEnglishSupport} onChange={(v) => set("interesseEnglishSupport", v)}>
              Tenho interesse no Academic English Support (reforço de inglês, serviço adicional).
            </CheckboxField>
          </div>

          <SectionTitle n={6}>Testemunhas (para a assinatura do contrato)</SectionTitle>
          <div className="grid-mobile-1" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0,1fr))", gap: 18 }}>
            <div className="field"><label>Testemunha 1 — Nome completo</label><input value={form.testemunha1Nome} onChange={(e) => set("testemunha1Nome", e.target.value)} /></div>
            <div className="field"><label>Testemunha 1 — CPF</label><input value={form.testemunha1Cpf} onChange={(e) => set("testemunha1Cpf", e.target.value)} /></div>
            <div className="field"><label>Testemunha 2 — Nome completo</label><input value={form.testemunha2Nome} onChange={(e) => set("testemunha2Nome", e.target.value)} /></div>
            <div className="field"><label>Testemunha 2 — CPF</label><input value={form.testemunha2Cpf} onChange={(e) => set("testemunha2Cpf", e.target.value)} /></div>
          </div>

          <SectionTitle n={7}>Declarações e consentimentos</SectionTitle>
          <CheckboxField checked={form.declaraVeracidade} onChange={(v) => set("declaraVeracidade", v)} required>
            Declaro que todas as informações e documentos que vou apresentar são verdadeiros, completos e atualizados.
          </CheckboxField>
          <CheckboxField checked={form.autorizaTratamentoDados} onChange={(v) => set("autorizaTratamentoDados", v)} required>
            Autorizo o tratamento dos meus dados pessoais e do estudante, necessários para a execução do contrato (matrícula, acompanhamento acadêmico, comunicação e cumprimento de obrigações legais), nos termos da LGPD.
          </CheckboxField>
          <CheckboxField checked={form.autorizaTransferenciaInternacional} onChange={(v) => set("autorizaTransferenciaInternacional", v)} required>
            Autorizo, especificamente, o compartilhamento e a transferência internacional dos dados necessários do estudante com a American Education International, LLC (EUA), instituição parceira responsável pelo programa acadêmico.
          </CheckboxField>

          <SectionTitle n={8}>Ciência e aceitação</SectionTitle>
          <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--ink-soft)" }}>Confirme que você entendeu cada um dos pontos abaixo:</p>
          {CIENCIA_ITENS.map((item, i) => (
            <CheckboxField
              key={i}
              checked={cienciaMarcados[i]}
              onChange={(v) => setCienciaMarcados((prev) => prev.map((x, idx) => (idx === i ? v : x)))}
            >
              {item}
            </CheckboxField>
          ))}

          {erro && (
            <div style={{ marginTop: 18, fontSize: 13.5, color: "var(--red)", background: "var(--tint)", borderRadius: 8, padding: "10px 14px" }}>{erro}</div>
          )}

          <button type="submit" disabled={status === "loading"} className="pill pill-red" style={{ width: "100%", justifyContent: "center", marginTop: 28 }}>
            {status === "loading" ? "Enviando..." : "Enviar informações"}
          </button>
        </form>
      </div>
    </div>
  );
}
