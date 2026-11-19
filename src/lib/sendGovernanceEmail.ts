import { Resend } from "resend";
import { ACTION_LABELS, type AuditSeverity } from "@/lib/auditLog";

const DESTINATARIO = "renatoarkos@gmail.com";
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Cores fixas (hex) só pra e-mail: ao contrário da página, o cliente de
// e-mail não tem acesso às variáveis CSS do site (var(--red) etc.), então
// usar SEVERITY_INFO.cor aqui renderizaria tudo sem cor nenhuma.
const SEVERITY_EMAIL: Record<AuditSeverity, { label: string; cor: string }> = {
  info: { label: "Informação", cor: "#2563eb" },
  warning: { label: "Atenção", cor: "#d97706" },
  critical: { label: "Alerta de segurança", cor: "#dc2626" },
};

export interface GovernanceEmailInput {
  actorEmail?: string | null;
  action: string;
  entityLabel?: string;
  details?: Record<string, unknown>;
  severity?: AuditSeverity;
}

/**
 * Envia o e-mail de governança pro Renato a cada evento registrado. Sem
 * RESEND_API_KEY configurada, so loga no console e nao falha — o resto do
 * sistema (log no banco, painel) continua funcionando normalmente.
 */
export async function sendGovernanceEmail(evento: GovernanceEmailInput): Promise<void> {
  const severidade = evento.severity ?? "info";
  const severidadeInfo = SEVERITY_EMAIL[severidade];
  const acaoLabel = ACTION_LABELS[evento.action] ?? evento.action;

  if (!resend) {
    console.log(`[governanca] RESEND_API_KEY ausente — e-mail nao enviado (${evento.action})`);
    return;
  }

  const prefixo = severidade === "critical" ? "🚨 " : severidade === "warning" ? "⚠️ " : "";
  const assunto = `${prefixo}[Promise Admin] ${acaoLabel}`;

  const detalhesHtml = evento.details
    ? Object.entries(evento.details)
        .map(([k, v]) => `<tr><td style="padding:4px 10px 4px 0;color:#666;">${k}</td><td style="padding:4px 0;">${String(v)}</td></tr>`)
        .join("")
    : "";

  try {
    await resend.emails.send({
      from: "Promise Admin <onboarding@resend.dev>",
      to: DESTINATARIO,
      subject: assunto,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto;">
          <div style="background:${severidadeInfo.cor}; color:#fff; padding:14px 20px; border-radius:10px 10px 0 0; font-weight:bold;">
            ${severidadeInfo.label} · ${acaoLabel}
          </div>
          <div style="border:1px solid #e2e2e2; border-top:none; border-radius:0 0 10px 10px; padding:20px;">
            ${evento.actorEmail ? `<p style="margin:0 0 10px;"><strong>Responsável:</strong> ${evento.actorEmail}</p>` : ""}
            ${evento.entityLabel ? `<p style="margin:0 0 10px;"><strong>Referente a:</strong> ${evento.entityLabel}</p>` : ""}
            ${detalhesHtml ? `<table style="border-collapse:collapse; margin-top:8px;">${detalhesHtml}</table>` : ""}
            <p style="margin:16px 0 0; font-size:12px; color:#888;">Painel de governança: https://www.promiseenglish.com/admin/governanca</p>
          </div>
        </div>
      `,
    });
  } catch (err) {
    console.error("[governanca] falha ao enviar e-mail:", err);
  }
}
