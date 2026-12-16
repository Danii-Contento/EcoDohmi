"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, HeartHandshake, Lock, UserPlus } from "lucide-react";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { DEFAULT_EL_ALTO_ZONE_ID, EL_ALTO_ZONES } from "@/app/lib/zonesElAlto";
import { Order, User } from "@/app/types/ecodohmi";

interface PostOrderRegisterCardProps {
  order: Order;
  onRegistered: (buyer: User) => void;
}

/**
 * Invita a crear cuenta tras finalizar el primer pedido sin registro,
 * prellenando nombre y WhatsApp y pidiendo únicamente datos faltantes.
 */
export function PostOrderRegisterCard({
  order,
  onRegistered,
}: PostOrderRegisterCardProps) {
  const [zoneId, setZoneId] = useState(
    order.originZoneId || DEFAULT_EL_ALTO_ZONE_ID
  );
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneUser, setDoneUser] = useState<User | null>(null);

  if (!order.buyerPhone) return null;

  if (doneUser) {
    return (
      <div className="rounded-2xl eco-alert-success p-4 space-y-2.5">
        <div className="flex items-center gap-2 font-brand text-[15px] font-bold">
          <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={2} />
          <span>¡Cuenta lista, {doneUser.name.split(" ")[0]}!</span>
        </div>
        <p className="text-[13px] leading-relaxed">
          Guardamos este pedido en tu perfil. Ahora también puedes postularte como{" "}
          <strong>Padrino de Caseras</strong> para ayudar a más puestos de tu barrio.
        </p>
        <Link
          href="/perfil-usuario#padrino"
          className="w-full min-h-[46px] px-4 rounded-xl bg-altiplano text-crema font-brand text-[14px] font-bold inline-flex items-center justify-center gap-2"
        >
          <HeartHandshake className="w-4 h-4 text-terracota" strokeWidth={2} />
          <span>Quiero ser Padrino de Caseras</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanPin = pin.replace(/\D/g, "").slice(0, 4);
    if (cleanPin.length !== 4) {
      setError("Elige un PIN de 4 números para entrar luego.");
      return;
    }

    try {
      setBusy(true);
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quick_neighbor_login",
          name: order.buyerName,
          phone: order.buyerPhone,
          pin: cleanPin,
          zoneId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.buyer) {
        setError(sanitizeUserError(data.error));
        return;
      }

      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "link_guest_order",
          orderId: order.id,
        }),
      });

      const created = data.buyer as User;
      setDoneUser(created);
      onRegistered(created);
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl eco-card p-4 space-y-3 border border-terracota/40"
    >
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-terracota">
          <UserPlus className="w-4 h-4" strokeWidth={2} />
          <span>Opcional · 1 paso rápido</span>
        </span>
        <h3 className="font-brand text-[16px] font-extrabold eco-text leading-snug">
          ¿Quieres guardar tu cuenta y activar Padrino de Caseras?
        </h3>
        <p className="text-[13px] eco-text-muted">
          Ya usamos tu nombre (<strong className="eco-text">{order.buyerName}</strong>) y WhatsApp. Solo completa estos 2 datos:
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-2.5 rounded-xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <select
          aria-label="Tu zona en El Alto"
          value={zoneId}
          onChange={(e) => setZoneId(e.target.value)}
          className="w-full min-h-[46px] px-3 rounded-xl eco-input text-[14px] font-medium"
        >
          {EL_ALTO_ZONES.map((z) => (
            <option key={z.id} value={z.id}>
              {z.name}
            </option>
          ))}
        </select>

        <div className="flex items-center rounded-xl eco-input px-3">
          <Lock className="w-4 h-4 eco-text-altiplano mr-2 shrink-0" strokeWidth={2} />
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            required
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="Crea tu PIN (4 núm.)"
            className="flex-1 min-h-[46px] bg-transparent text-[14px] font-brand font-bold tracking-widest tabular-nums focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="w-full min-h-[46px] px-4 rounded-xl eco-btn-primary font-brand text-[14px] font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <UserPlus className="w-4 h-4" strokeWidth={2} />
        <span>{busy ? "Creando cuenta..." : "Crear cuenta y habilitar Padrino"}</span>
      </button>
    </form>
  );
}
