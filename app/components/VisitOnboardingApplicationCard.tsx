"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { BolivianPhoneField } from "@/app/components/QuickNeighborAuthForm";
import { VISIT_SLOTS } from "@/app/lib/featureFlags";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import {
  formatBolivianPhoneDisplay,
  normalizeBolivianPhone,
  sanitizeLocalPhoneInput,
} from "@/app/lib/phone";
import {
  DEFAULT_EL_ALTO_ZONE_ID,
  EL_ALTO_ZONES,
  getZoneName,
} from "@/app/lib/zonesElAlto";
import {
  PartnerApplication,
  PartnerApplicationRole,
  RiderVehicleType,
  User,
} from "@/app/types/ecodohmi";

interface VisitOnboardingApplicationCardProps {
  role: PartnerApplicationRole;
  user?: User | null;
  onSubmitted?: (app: PartnerApplication) => void;
}

/**
 * Flujo unificado de pre-registro + agenda de visita/inducción
 * compartido entre Padrinos de Caseras y Eco-Riders (con bonificación diferenciada en Bs).
 */
export function VisitOnboardingApplicationCard({
  role,
  user,
  onSubmitted,
}: VisitOnboardingApplicationCardProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [fullName, setFullName] = useState(user?.name || "");
  const [ciNumber, setCiNumber] = useState(user?.ciNumber || "");
  const [phoneDigits, setPhoneDigits] = useState(
    sanitizeLocalPhoneInput(user?.phone || "")
  );
  const [zoneId, setZoneId] = useState(user?.zoneId || DEFAULT_EL_ALTO_ZONE_ID);
  const [vehicleType, setVehicleType] =
    useState<RiderVehicleType>("bicicleta");
  const [visitDate, setVisitDate] = useState(todayIso);
  const [visitSlot, setVisitSlot] = useState<string>(VISIT_SLOTS[0]);

  const [existingApp, setExistingApp] = useState<PartnerApplication | null>(null);
  const [loadingApp, setLoadingApp] = useState(Boolean(user));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadExisting = useCallback(async () => {
    if (!user) {
      setLoadingApp(false);
      return;
    }
    try {
      setLoadingApp(true);
      const res = await fetch(`/api/applications?role=${role}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const first = Array.isArray(data.applications)
          ? data.applications[0]
          : null;
        setExistingApp(first ?? null);
      }
    } finally {
      setLoadingApp(false);
    }
  }, [role, user]);

  useEffect(() => {
    void loadExisting();
  }, [loadExisting]);

  useEffect(() => {
    if (user?.name && !fullName) setFullName(user.name);
    if (user?.phone && !phoneDigits) {
      setPhoneDigits(sanitizeLocalPhoneInput(user.phone));
    }
    if (user?.zoneId) setZoneId(user.zoneId);
  }, [user, fullName, phoneDigits]);

  const isPadrino = role === "padrino";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const normalizedPhone = normalizeBolivianPhone(phoneDigits);
    if (!fullName.trim()) {
      setError("Escribe tu nombre completo.");
      return;
    }
    if (!ciNumber.trim() || ciNumber.trim().length < 4) {
      setError("Ingresa tu número de CI.");
      return;
    }
    if (!normalizedPhone) {
      setError("Ingresa tu WhatsApp de 8 dígitos.");
      return;
    }
    if (!visitDate) {
      setError("Selecciona una fecha para tu visita de inducción.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationRole: role,
          fullName: fullName.trim(),
          phone: normalizedPhone,
          ciNumber: ciNumber.trim(),
          zoneId,
          vehicleType: isPadrino ? null : vehicleType,
          visitDate,
          visitSlot,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.application) {
        setError(sanitizeUserError(data.error));
        return;
      }
      const created = data.application as PartnerApplication;
      setExistingApp(created);
      onSubmitted?.(created);
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingApp) {
    return <div className="h-36 rounded-2xl eco-skeleton-block" />;
  }

  if (existingApp) {
    return (
      <section className="rounded-2xl eco-card-altiplano p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold eco-text-altiplano">
            <CheckCircle2 className="w-4 h-4 text-terracota" strokeWidth={2} />
            <span>
              {isPadrino
                ? "Pre-registro Padrino de Caseras recibido"
                : "Pre-registro Eco-Rider recibido"}
            </span>
          </span>
          <span className="px-3 py-1 rounded-full eco-alert-success text-[12px] font-medium">
            Visita agendada
          </span>
        </div>

        <div className="rounded-xl eco-inset p-3.5 space-y-1.5 text-[14px]">
          <p className="font-brand font-bold eco-text">{existingApp.fullName}</p>
          <p className="text-[13px] eco-text-muted tabular-nums">
            CI: {existingApp.ciNumber} · {formatBolivianPhoneDisplay(existingApp.phone)} ·{" "}
            {getZoneName(existingApp.zoneId)}
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-3 text-[13px] font-medium eco-text-altiplano tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-4 h-4 text-terracota" strokeWidth={2} />
              <span>{existingApp.visitDate}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-4 h-4 text-terracota" strokeWidth={2} />
              <span>{existingApp.visitSlot}</span>
            </span>
          </div>
        </div>

        <p className="text-[13px] eco-text-muted leading-relaxed">
          {existingApp.bonusSchemeSummary}
        </p>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl eco-card p-4 sm:p-5 space-y-3.5"
    >
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-terracota">
          <HeartHandshake className="w-4 h-4" strokeWidth={2} />
          <span>
            {isPadrino
              ? "Pre-registro · Padrino de Caseras"
              : "Pre-registro y horario de visita · Eco-Rider"}
          </span>
        </span>
        <h3 className="font-brand text-lg font-extrabold eco-text leading-snug">
          {isPadrino
            ? "Ayuda a Caseras de tu barrio a digitalizarse"
            : "Agenda tu visita presencial de verificación"}
        </h3>
        <p className="text-[13px] eco-text-muted leading-relaxed">
          {isPadrino
            ? "Saca un horario de visita breve. Mismo proceso que Eco-Riders, con bonificación diferenciada en Bs por puestos activados."
            : "Registra tus datos y elige fecha y horario para tu visita de inducción (movilidad sin emisiones)."}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3">
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Nombre completo *"
          className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            required
            value={ciNumber}
            onChange={(e) => setCiNumber(e.target.value)}
            placeholder="Número de CI *"
            className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
          />

          <select
            aria-label="Zona de El Alto"
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
          >
            {EL_ALTO_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </select>
        </div>

        <BolivianPhoneField
          id={`visit-app-phone-${role}`}
          label="Tu WhatsApp (8 dígitos)"
          value={phoneDigits}
          onChange={setPhoneDigits}
        />

        {!isPadrino && (
          <select
            aria-label="Vehículo sin emisiones"
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value as RiderVehicleType)}
            className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
          >
            <option value="bicicleta">Bicicleta (sin emisiones)</option>
            <option value="moto_electrica">Moto eléctrica (sin emisiones)</option>
            <option value="pie">A pie (misma zona)</option>
          </select>
        )}

        <div className="rounded-2xl eco-inset p-3.5 space-y-2.5">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold eco-text-altiplano">
            <Calendar className="w-4 h-4 text-terracota" strokeWidth={2} />
            <span>Saca tu horario para la visita:</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="date"
              required
              min={todayIso}
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              className="w-full min-h-[46px] px-3 rounded-xl eco-input text-[14px] tabular-nums"
            />
            <select
              aria-label="Horario de visita"
              value={visitSlot}
              onChange={(e) => setVisitSlot(e.target.value)}
              className="w-full min-h-[46px] px-3 rounded-xl eco-input text-[14px] font-medium"
            >
              {VISIT_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-xl eco-alert-success p-3 text-[12px] flex items-start gap-2 leading-snug">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
        <span>
          {isPadrino
            ? "La bonificación en Bs para Padrinos es independiente a los envíos y se detalla en la visita agendada."
            : "Durante tu visita validamos tu CI y vehículo para activar tu perfil de Eco-Rider."}
        </span>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full min-h-[50px] px-4 rounded-xl eco-btn-cta font-brand text-[15px] font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <Calendar className="w-4 h-4" strokeWidth={2} />
        <span>
          {submitting ? "Agendando visita..." : "Confirmar pre-registro y horario"}
        </span>
      </button>
    </form>
  );
}
