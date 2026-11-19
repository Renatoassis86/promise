export interface VerificacaoSpam {
  bloquear: boolean; // honeypot preenchido: confianca alta, nunca insere, so loga.
  suspeito: boolean; // envio rapido demais sem preencher honeypot: insere mas sinaliza.
  motivo?: string;
}

/**
 * Honeypot (campo "website" invisivel, so bot preenche) + tempo de
 * preenchimento. Nunca bloqueia so por timing, pra nao arriscar perder um
 * lead real preenchido rapido com autofill do navegador -- so bloqueia
 * quando o honeypot pega, que nao tem falso positivo possivel num uso
 * normal.
 */
export function verificarSpam(body: { website?: unknown; tempoPreenchimentoMs?: unknown }): VerificacaoSpam {
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return { bloquear: true, suspeito: false, motivo: `honeypot preenchido com "${body.website.trim().slice(0, 80)}"` };
  }
  const tempo = Number(body.tempoPreenchimentoMs);
  if (Number.isFinite(tempo) && tempo < 1500) {
    return { bloquear: false, suspeito: true, motivo: `formulário enviado em ${tempo}ms` };
  }
  return { bloquear: false, suspeito: false };
}
