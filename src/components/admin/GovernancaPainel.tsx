"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ACTION_LABELS, SEVERITY_INFO, type AuditSeverity } from "@/lib/auditLog";

export interface EventoAuditoria {
  id: string;
  created_at: string;
  actor_email: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  entity_label: string | null;
  details: Record<string, unknown> | null;
  severity: AuditSeverity;
}

function formatData(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }) + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function actionLabel(action: string): string {
  return ACTION_LABELS[action] ?? action;
}

const FILTROS: { value: "todos" | AuditSeverity; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "critical", label: "Alertas de segurança" },
  { value: "warning", label: "Atenção" },
  { value: "info", label: "Informação" },
];

function DetalhesEvento({ details }: { details: Record<string, unknown> | null }) {
  if (!details || Object.keys(details).length === 0) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
      {Object.entries(details).map(([k, v]) => (
        <span key={k} style={{ fontSize: 11.5, fontWeight: 600, color: "var(--ink-soft)", background: "var(--tint)", borderRadius: 999, padding: "3px 10px" }}>
          {k}: {String(v)}
        </span>
      ))}
    </div>
  );
}

function EventoCard({ evento, novo }: { evento: EventoAuditoria; novo: boolean }) {
  const info = SEVERITY_INFO[evento.severity] ?? SEVERITY_INFO.info;
  return (
    <div
      className="admin-card"
      style={{
        padding: "14px 18px",
        borderLeft: `4px solid ${info.cor}`,
        background: novo ? "color-mix(in srgb, " + info.cor + " 6%, #fff)" : "#fff",
        transition: "background 1.2s ease",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em", color: info.cor }}>{info.label}</span>
            <span style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>{formatData(evento.created_at)}</span>
          </div>
          <div style={{ fontWeight: 700, fontSize: 14.5, color: "var(--ink)" }}>{actionLabel(evento.action)}</div>
        </div>
        {evento.actor_email && (
          <span style={{ fontSize: 11.5, color: "var(--ink-soft)", textAlign: "right" }}>{evento.actor_email}</span>
        )}
      </div>
      {evento.entity_label && (
        <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 6 }}>
          {evento.entity_type ? `${evento.entity_type}: ` : ""}
          {evento.entity_label}
        </div>
      )}
      <DetalhesEvento details={evento.details} />
    </div>
  );
}

export default function GovernancaPainel({ eventosIniciais }: { eventosIniciais: EventoAuditoria[] }) {
  const [eventos, setEventos] = useState(eventosIniciais);
  const [filtro, setFiltro] = useState<"todos" | AuditSeverity>("todos");
  const [idsNovos, setIdsNovos] = useState<Set<string>>(new Set());
  const [conectado, setConectado] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    const canal = supabase
      .channel("audit_log_realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "audit_log" }, (payload) => {
        const novoEvento = payload.new as EventoAuditoria;
        setEventos((prev) => [novoEvento, ...prev]);
        setIdsNovos((prev) => new Set(prev).add(novoEvento.id));
        setTimeout(() => {
          setIdsNovos((prev) => {
            const next = new Set(prev);
            next.delete(novoEvento.id);
            return next;
          });
        }, 4000);
      })
      .subscribe((status) => setConectado(status === "SUBSCRIBED"));

    return () => {
      supabase.removeChannel(canal);
    };
  }, []);

  const eventosFiltrados = useMemo(
    () => (filtro === "todos" ? eventos : eventos.filter((e) => e.severity === filtro)),
    [eventos, filtro]
  );

  const totalCritico = eventos.filter((e) => e.severity === "critical").length;
  const totalAtencao = eventos.filter((e) => e.severity === "warning").length;
  const totalInfo = eventos.filter((e) => e.severity === "info").length;

  return (
    <div>
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: "var(--ink)", margin: "0 0 6px" }}>Governança</h1>
          <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-soft)", maxWidth: 640 }}>
            Registro em tempo real de tudo que acontece no painel administrativo: logins, alterações, exclusões, restaurações e spam
            bloqueado. Visível apenas para você.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: conectado ? "var(--blue)" : "var(--ink-soft)" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: conectado ? "var(--blue)" : "var(--ink-soft)", display: "inline-block" }} />
          {conectado ? "Ao vivo" : "Conectando..."}
        </div>
      </div>

      <div className="admin-stats-row" style={{ marginBottom: 20 }}>
        <div className="admin-stat-tile" style={{ ["--stat-cor" as string]: "var(--ink)" }}>
          <div className="admin-stat-valor">{eventos.length}</div>
          <div className="admin-stat-label">Eventos registrados</div>
        </div>
        <div className="admin-stat-tile" style={{ ["--stat-cor" as string]: "var(--red)" }}>
          <div className="admin-stat-valor">{totalCritico}</div>
          <div className="admin-stat-label">Alertas de segurança</div>
        </div>
        <div className="admin-stat-tile" style={{ ["--stat-cor" as string]: "var(--orange)" }}>
          <div className="admin-stat-valor">{totalAtencao}</div>
          <div className="admin-stat-label">Atenção</div>
        </div>
        <div className="admin-stat-tile" style={{ ["--stat-cor" as string]: "var(--blue)" }}>
          <div className="admin-stat-valor">{totalInfo}</div>
          <div className="admin-stat-label">Informação</div>
        </div>
      </div>

      {totalCritico > 0 && (
        <div style={{ marginBottom: 20, fontSize: 13, fontWeight: 700, color: "var(--red)", background: "color-mix(in srgb, var(--red) 8%, #fff)", borderRadius: 10, padding: "10px 14px" }}>
          {totalCritico} alerta{totalCritico > 1 ? "s" : ""} de segurança registrado{totalCritico > 1 ? "s" : ""} (ex.: tentativas de login com senha incorreta).
        </div>
      )}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20 }}>
        {FILTROS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFiltro(f.value)}
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              padding: "7px 14px",
              borderRadius: 999,
              border: `1px solid ${filtro === f.value ? "var(--blue)" : "var(--line)"}`,
              background: filtro === f.value ? "var(--blue)" : "#fff",
              color: filtro === f.value ? "#fff" : "var(--ink-soft)",
              cursor: "pointer",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {eventosFiltrados.length === 0 ? (
        <div className="admin-card" style={{ padding: 24, textAlign: "center", color: "var(--ink-soft)", fontSize: 13.5 }}>
          Nenhum evento registrado ainda.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {eventosFiltrados.map((e) => (
            <EventoCard key={e.id} evento={e} novo={idsNovos.has(e.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
