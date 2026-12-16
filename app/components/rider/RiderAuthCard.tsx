"use client";

import React, { useState } from "react";
import { AlertCircle, ArrowRight, Bike, Lock } from "lucide-react";
import { EcoDohmiLogo } from "@/app/components/EcoDohmiLogo";
import { BolivianPhoneField } from "@/app/components/QuickNeighborAuthForm";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { normalizeBolivianPhone } from "@/app/lib/phone";
import { DEFAULT_EL_ALTO_ZONE_ID, EL_ALTO_ZONES } from "@/app/lib/zonesElAlto";
import { RiderVehicleType, User } from "@/app/types/ecodohmi";

interface RiderAuthCardProps {
  onAuthenticated: (rider: User) => void;
}

export function RiderAuthCard({ onAuthenticated }: RiderAuthCardProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [ciNumber, setCiNumber] = useState("");
  const [zoneId, setZoneId] = useState(DEFAULT_EL_ALTO_ZONE_ID);
  const [vehicleType, setVehicleType] = useState<RiderVehicleType>("bicicleta");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const normalizedPhone = normalizeBolivianPhone(phoneDigits);
    if (!normalizedPhone) {
      setError("Ingresa tu celular de WhatsApp de 8 dígitos.");
      return;
    }
    const cleanPin = pin.replace(/\D/g, "").slice(0, 4);
    if (cleanPin.length !== 4) {
      setError("Ingresa tu PIN de 4 números.");
      return;
    }

    try {
      setBusy(true);
      const payload =
        mode === "login"
          ? { action: "rider_login", phone: normalizedPhone, pin: cleanPin }
          : {
              action: "rider_register",
              name: name.trim(),
              ciNumber: ciNumber.trim(),
              zoneId,
              vehicleType,
              phone: normalizedPhone,
              pin: cleanPin,
            };

      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.rider) {
        setError(sanitizeUserError(data.error));
        return;
      }
      onAuthenticated(data.rider as User);
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl eco-card p-5 sm:p-6 space-y-5 max-w-md mx-auto">
      <div className="space-y-3 text-center">
        <div className="flex justify-center">
          <EcoDohmiLogo variant="vertical" size="md" />
        </div>
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full eco-alert-success text-[13px] font-medium">
            <Bike className="w-4 h-4" strokeWidth={2} />
            <span>Panel Eco-Rider · Movilidad sin emisiones</span>
          </span>
          <h1 className="font-brand text-2xl font-extrabold eco-text">
            Entregas con Doble PIN
          </h1>
          <p className="text-[14px] eco-text-muted tabular-nums">
            Moto eléctrica o bicicleta (sin emisiones) · Bs 9–12 cobrados directo a la Casera al recoger.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`min-h-[48px] rounded-xl text-[14px] font-medium ${
            mode === "login" ? "eco-btn-primary" : "eco-btn-ghost"
          }`}
        >
          Ya soy rider
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError(null);
          }}
          className={`min-h-[48px] rounded-xl text-[14px] font-medium ${
            mode === "register" ? "eco-btn-primary" : "eco-btn-ghost"
          }`}
        >
          Registrarme
        </button>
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

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === "register" && (
          <>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre completo *"
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
            />
            <input
              type="text"
              required
              value={ciNumber}
              onChange={(e) => setCiNumber(e.target.value)}
              placeholder="Número de CI *"
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
            />
            <select
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
            >
              {EL_ALTO_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  Zona base: {z.name}
                </option>
              ))}
            </select>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value as RiderVehicleType)}
              className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
            >
              <option value="bicicleta">Bicicleta</option>
              <option value="moto_electrica">Moto eléctrica</option>
              <option value="pie">A pie (misma zona)</option>
            </select>
          </>
        )}

        <BolivianPhoneField
          id="rider-auth-phone"
          label="Tu WhatsApp (8 dígitos)"
          value={phoneDigits}
          onChange={setPhoneDigits}
        />

        <div className="space-y-1.5">
          <label
            htmlFor="rider-auth-pin"
            className="block text-[13px] font-medium eco-text"
          >
            PIN de 4 números *
          </label>
          <div className="flex items-center rounded-xl border border-arena bg-white dark:bg-[#15241B] focus-within:border-altiplano px-3">
            <Lock className="w-4 h-4 eco-text-altiplano mr-2 shrink-0" strokeWidth={2} />
            <input
              id="rider-auth-pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              required
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="Ej. 4321"
              className="flex-1 min-h-[48px] bg-transparent text-[16px] font-brand font-bold tracking-[0.25em] tabular-nums focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full min-h-[52px] rounded-xl eco-btn-cta font-brand text-[16px] font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <span>{busy ? "Ingresando..." : mode === "login" ? "Entrar a repartir" : "Activar perfil"}</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </button>

        {mode === "login" && (
          <p className="text-[13px] eco-text-muted text-center tabular-nums">
            Demo Rider: WhatsApp <strong>70000003</strong> · PIN <strong>4321</strong>.
          </p>
        )}
      </form>
    </section>
  );
}
