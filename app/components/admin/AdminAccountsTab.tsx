"use client";

import React, { useMemo, useState } from "react";
import {
  Ban,
  Bike,
  CheckCircle2,
  Search,
  Store,
  User as UserIcon,
  UserCheck,
  XCircle,
} from "lucide-react";
import { getZoneName } from "@/app/lib/zonesElAlto";
import {
  PartnerApplication,
  PartnerApplicationStatus,
  User,
  UserRole,
} from "@/app/types/ecodohmi";

interface AdminAccountsTabProps {
  users: User[];
  applications: PartnerApplication[];
  busyKey: string | null;
  onToggleBlockUser: (userId: string, blocked: boolean) => void;
  onUpdateApplicationStatus: (
    appId: string,
    status: PartnerApplicationStatus
  ) => void;
}

type RoleFilter = "all" | UserRole;

const ROLE_LABELS: Record<UserRole, string> = {
  merchant: "Casera",
  rider: "Eco-Rider",
  buyer: "Vecino",
};

export function AdminAccountsTab({
  users,
  applications,
  busyKey,
  onToggleBlockUser,
  onUpdateApplicationStatus,
}: AdminAccountsTabProps) {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [query, setQuery] = useState("");

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!q) return true;
      return `${u.name} ${u.storeName || ""} ${u.phone || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [users, roleFilter, query]);

  return (
    <div className="space-y-4">
      <section aria-label="Cuentas y Riders" className="rounded-2xl eco-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-brand text-headline-md eco-text tabular-nums">
            Cuentas registradas ({filteredUsers.length})
          </h2>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "all", label: "Todos" },
                { key: "rider", label: "Riders" },
                { key: "merchant", label: "Caseras" },
                { key: "buyer", label: "Vecinos" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setRoleFilter(tab.key)}
                className={`px-3 min-h-[36px] rounded-full text-[13px] font-medium transition ${
                  roleFilter === tab.key
                    ? "bg-altiplano text-crema"
                    : "eco-btn-ghost"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center rounded-full eco-inset px-3.5">
          <Search className="w-4 h-4 eco-text-altiplano shrink-0 mr-2" strokeWidth={2} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, puesto o teléfono..."
            className="flex-1 min-h-[42px] bg-transparent text-[14px] eco-text focus:outline-none"
          />
        </div>

        <div className="space-y-2.5">
          {filteredUsers.map((u) => {
            const isBlocked = Boolean(u.isBlocked);
            const RoleIcon =
              u.role === "rider" ? Bike : u.role === "merchant" ? Store : UserIcon;
            return (
              <article
                key={u.id}
                className="rounded-xl eco-inset p-3.5 flex flex-wrap items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-[#1A2C21] border border-arena flex items-center justify-center eco-text-altiplano shrink-0">
                    <RoleIcon className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <strong className="font-brand text-[14px] font-bold eco-text">
                        {u.storeName || u.name}
                      </strong>
                      <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#1A2C21] border border-arena text-[13px] font-medium eco-text-muted">
                        {ROLE_LABELS[u.role]}
                      </span>
                      {isBlocked && (
                        <span className="px-2 py-0.5 rounded-full eco-alert-error text-[13px] font-bold">
                          Bloqueada
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] eco-text-muted tabular-nums">
                      {u.phone || "Sin celular"} · {getZoneName(u.zoneId)}
                      {u.role === "rider" && u.ciNumber ? ` · CI ${u.ciNumber}` : ""}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busyKey === `block-${u.id}`}
                  onClick={() => onToggleBlockUser(u.id, !isBlocked)}
                  className={`px-3.5 min-h-[38px] rounded-full text-[13px] font-brand font-bold inline-flex items-center gap-1.5 shrink-0 ${
                    isBlocked ? "eco-alert-success" : "eco-btn-danger"
                  }`}
                >
                  {isBlocked ? (
                    <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
                  ) : (
                    <Ban className="w-4 h-4" strokeWidth={2} />
                  )}
                  <span>{isBlocked ? "Desbloquear" : "Bloquear cuenta"}</span>
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Solicitudes de pre-registro (Riders y Padrinos) */}
      <section aria-label="Solicitudes de ingreso" className="rounded-2xl eco-card p-4 space-y-3">
        <h2 className="font-brand text-headline-md eco-text inline-flex items-center gap-2 tabular-nums">
          <UserCheck className="w-5 h-5 eco-text-altiplano" strokeWidth={2} />
          <span>Solicitudes Riders y Padrinos ({applications.length})</span>
        </h2>

        {applications.length === 0 ? (
          <p className="text-body-sm eco-text-muted">
            No hay solicitudes pendientes en este momento.
          </p>
        ) : (
          <div className="space-y-2.5">
            {applications.map((app) => (
              <article
                key={app.id}
                className="rounded-xl eco-inset p-3.5 flex flex-wrap items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <strong className="font-brand text-[14px] font-bold eco-text">
                      {app.fullName}
                    </strong>
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#1A2C21] border border-arena text-[13px] font-medium">
                      {app.applicationRole === "rider" ? "Eco-Rider" : "Padrino"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full eco-alert-success text-[13px] font-medium">
                      {app.status}
                    </span>
                  </div>
                  <p className="text-[13px] eco-text-muted tabular-nums">
                    {app.phone} · CI {app.ciNumber} · {getZoneName(app.zoneId)} ·{" "}
                    {app.visitDate} ({app.visitSlot})
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={busyKey === `app-${app.id}`}
                    onClick={() => onUpdateApplicationStatus(app.id, "approved")}
                    className="px-3 min-h-[36px] rounded-full eco-alert-success text-[13px] font-bold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Aprobar</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyKey === `app-${app.id}`}
                    onClick={() => onUpdateApplicationStatus(app.id, "rejected")}
                    className="px-3 min-h-[36px] rounded-full eco-btn-danger text-[13px] font-bold inline-flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Rechazar</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
