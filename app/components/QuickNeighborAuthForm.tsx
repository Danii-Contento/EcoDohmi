"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Phone,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import {
  formatBolivianPhoneDisplay,
  isValidBolivianPhone,
  normalizeBolivianPhone,
  sanitizeLocalPhoneInput,
} from "@/app/lib/phone";
import { User } from "@/app/types/ecodohmi";

interface BolivianPhoneFieldProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (digits: string) => void;
  placeholder?: string;
  required?: boolean;
  helperText?: string;
}

export function BolivianPhoneField({
  id = "neighbor-whatsapp-input",
  label = "WhatsApp (8 dígitos)",
  value,
  onChange,
  placeholder = "Ej. 76543210",
  required = true,
  helperText,
}: BolivianPhoneFieldProps) {
  const localDigits = sanitizeLocalPhoneInput(value);
  const isComplete = isValidBolivianPhone(localDigits);

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-medium eco-text">
        {label} {required ? "*" : ""}
      </label>

      <div className="flex items-stretch rounded-xl border border-arena dark:border-altiplano bg-white dark:bg-[#15241B] focus-within:border-altiplano overflow-hidden transition-colors">
        <span
          aria-hidden="true"
          className="inline-flex items-center px-3 bg-crema dark:bg-altiplano/40 border-r border-arena text-[14px] font-brand font-bold eco-text-altiplano shrink-0 select-none tabular-nums"
        >
          +591
        </span>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          required={required}
          value={localDigits}
          onChange={(e) => onChange(sanitizeLocalPhoneInput(e.target.value))}
          placeholder={placeholder}
          className="flex-1 min-w-0 min-h-[48px] px-3 bg-transparent text-[15px] font-medium tracking-wide eco-text tabular-nums focus:outline-none"
        />
        {isComplete && (
          <span
            aria-label="Número válido"
            className="inline-flex items-center pr-3 eco-text-altiplano shrink-0"
          >
            <CheckCircle2 className="w-5 h-5" strokeWidth={2} />
          </span>
        )}
      </div>

      <p className="text-[13px] eco-text-muted tabular-nums">
        {isComplete
          ? `Listo: ${formatBolivianPhoneDisplay(localDigits)}`
          : helperText || "Solo los 8 dígitos de tu celular en Bolivia."}
      </p>
    </div>
  );
}

interface QuickNeighborAuthFormProps {
  initialName?: string;
  initialPhone?: string;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  onAuthenticated: (buyer: User) => void;
  onCancel?: () => void;
}

export function QuickNeighborAuthForm({
  initialName = "",
  initialPhone = "",
  title = "Entra en 10 segundos",
  subtitle = "Con tu nombre, WhatsApp y un PIN de 4 números guardas tus pedidos y sumas Puntos Dohmi.",
  submitLabel = "Continuar",
  onAuthenticated,
  onCancel,
}: QuickNeighborAuthFormProps) {
  const [nameInput, setNameInput] = useState(initialName);
  const [phoneDigits, setPhoneDigits] = useState(() =>
    sanitizeLocalPhoneInput(initialPhone)
  );
  const [pinInput, setPinInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = nameInput.trim();
    if (!cleanName) {
      setError("Escribe tu nombre o apodo para continuar.");
      return;
    }
    const normalizedPhone = normalizeBolivianPhone(phoneDigits);
    if (!normalizedPhone) {
      setError("Ingresa los 8 dígitos de tu WhatsApp de Bolivia.");
      return;
    }
    const cleanPin = pinInput.replace(/\D/g, "").slice(0, 4);
    if (cleanPin.length !== 4) {
      setError("Elige o escribe tu PIN de 4 números.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quick_neighbor_login",
          name: cleanName,
          phone: normalizedPhone,
          pin: cleanPin,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.buyer) {
        setError(sanitizeUserError(data.error));
        return;
      }
      onAuthenticated(data.buyer as User);
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full eco-alert-success text-[13px] font-medium">
          <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>WhatsApp + PIN (sin SMS)</span>
        </div>
        <h2 className="font-brand text-2xl font-extrabold eco-text leading-tight">
          {title}
        </h2>
        <p className="text-[14px] eco-text-muted leading-relaxed">{subtitle}</p>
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

      <div className="space-y-1.5">
        <label
          htmlFor="quick-neighbor-name"
          className="block text-[13px] font-medium eco-text"
        >
          Tu nombre o apodo *
        </label>
        <div className="flex items-center rounded-xl border border-arena bg-white dark:bg-[#15241B] focus-within:border-altiplano px-3">
          <UserIcon
            className="w-4 h-4 eco-text-altiplano shrink-0 mr-2"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            id="quick-neighbor-name"
            type="text"
            autoComplete="name"
            required
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Ej. Mateo Quispe"
            className="flex-1 min-w-0 min-h-[48px] bg-transparent text-[15px] eco-text focus:outline-none"
          />
        </div>
      </div>

      <BolivianPhoneField
        id="quick-neighbor-phone"
        value={phoneDigits}
        onChange={setPhoneDigits}
      />

      <div className="space-y-1.5">
        <label
          htmlFor="quick-neighbor-pin"
          className="block text-[13px] font-medium eco-text"
        >
          Tu PIN de 4 números *
        </label>
        <div className="flex items-center rounded-xl border border-arena bg-white dark:bg-[#15241B] focus-within:border-altiplano px-3">
          <Lock
            className="w-4 h-4 eco-text-altiplano shrink-0 mr-2"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            id="quick-neighbor-pin"
            type="password"
            inputMode="numeric"
            maxLength={4}
            required
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="Ej. 1234"
            className="flex-1 min-w-0 min-h-[48px] bg-transparent text-[16px] font-brand font-bold tracking-[0.25em] tabular-nums eco-text placeholder:tracking-normal placeholder:font-sans focus:outline-none"
          />
        </div>
        <p className="text-[13px] eco-text-muted tabular-nums">
          Demo vecino: WhatsApp <strong>60000001</strong> · PIN <strong>1234</strong>.
        </p>
      </div>

      <div className="space-y-2 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[50px] px-5 py-3 rounded-xl eco-btn-cta font-brand text-[16px] font-bold active:scale-[0.98] transition disabled:opacity-60 flex items-center justify-center gap-2"
        >
          <Phone className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>{isSubmitting ? "Ingresando..." : submitLabel}</span>
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-full min-h-[44px] rounded-xl text-[14px] font-medium eco-text-muted hover:eco-text transition"
          >
            Seguir viendo sin entrar
          </button>
        )}
      </div>
    </form>
  );
}

interface QuickNeighborAuthModalProps {
  open: boolean;
  initialName?: string;
  initialPhone?: string;
  onClose: () => void;
  onAuthenticated: (buyer: User) => void;
}

export function QuickNeighborAuthModal({
  open,
  initialName,
  initialPhone,
  onClose,
  onAuthenticated,
}: QuickNeighborAuthModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Acceso rápido de vecino"
      className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-card p-5 sm:p-6 relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar acceso rápido"
          className="absolute top-4 right-4 w-10 h-10 rounded-xl eco-inset flex items-center justify-center"
        >
          <X className="w-5 h-5" strokeWidth={2} />
        </button>

        <QuickNeighborAuthForm
          initialName={initialName}
          initialPhone={initialPhone}
          onAuthenticated={(buyer) => {
            onAuthenticated(buyer);
            onClose();
          }}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}
