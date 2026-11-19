import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendGovernanceEmail } from "@/lib/sendGovernanceEmail";
import type { AuditSeverity } from "@/lib/auditLog";

export interface AuditEventServerInput {
  actorEmail?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  entityLabel?: string;
  details?: Record<string, unknown>;
  severity?: AuditSeverity;
}

/**
 * Grava o evento no audit_log (via service_role, sempre funciona mesmo pra
 * eventos anonimos como spam bloqueado) e dispara o e-mail de governanca em
 * paralelo. Usado direto pelas rotas de API — nunca importar num componente
 * client, ja que depende da service_role key.
 */
export async function registrarEventoServidor(evento: AuditEventServerInput): Promise<void> {
  if (!supabaseAdmin) return;

  const payload = {
    actor_email: evento.actorEmail ?? null,
    action: evento.action,
    entity_type: evento.entityType ?? null,
    entity_id: evento.entityId ?? null,
    entity_label: evento.entityLabel ?? null,
    details: evento.details ?? null,
    severity: evento.severity ?? "info",
  };

  await supabaseAdmin.from("audit_log").insert([payload]);
  sendGovernanceEmail(evento).catch(() => {});
}
