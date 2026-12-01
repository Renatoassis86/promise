export type AuditSeverity = "info" | "warning" | "critical";

export interface AuditEventInput {
  action: string;
  entityType?: string;
  entityId?: string;
  entityLabel?: string;
  details?: Record<string, unknown>;
  severity?: AuditSeverity;
}

export const ACTION_LABELS: Record<string, string> = {
  login: "Login no painel administrativo",
  login_falhou: "Tentativa de login com senha incorreta",
  lead_criado: "Novo lead recebido pelo site",
  spam_bloqueado: "Envio de spam bloqueado",
  status_alterado: "Status de um lead foi alterado",
  lead_editado: "Dados de um lead foram editados",
  lead_excluido: "Lead movido para a lixeira",
  lead_restaurado: "Lead restaurado da lixeira",
  contrato_ahs_recebido: "Novo formulário de contrato (American High School) recebido",
  contrato_ahs_status_alterado: "Status de um formulário de contrato foi alterado",
  contrato_ahs_excluido: "Formulário de contrato movido para a lixeira",
  contrato_ahs_restaurado: "Formulário de contrato restaurado da lixeira",
};

export const SEVERITY_INFO: Record<AuditSeverity, { label: string; cor: string }> = {
  info: { label: "Informação", cor: "var(--blue)" },
  warning: { label: "Atenção", cor: "var(--orange)" },
  critical: { label: "Alerta de segurança", cor: "var(--red)" },
};

/**
 * Registra um evento de auditoria a partir do navegador (admin autenticado).
 * A rota /api/audit confirma a sessão no servidor antes de gravar — o
 * actorEmail nunca é confiado vindo do cliente.
 */
export async function registrarEvento(evento: AuditEventInput): Promise<void> {
  try {
    await fetch("/api/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(evento),
    });
  } catch {
    // Nunca trava a ação principal do usuário por causa do log.
  }
}
