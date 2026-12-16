"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, Camera, QrCode, X } from "lucide-react";
import { ThemeToggleSetting } from "@/app/components/ThemeToggleSetting";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import { compressImageToWebP } from "@/app/lib/imageCompressor";
import { DEFAULT_EL_ALTO_ZONE_ID, EL_ALTO_ZONES } from "@/app/lib/zonesElAlto";
import { User } from "@/app/types/ecodohmi";

interface CaseritaSettingsModalProps {
  open: boolean;
  merchant: User;
  onClose: () => void;
  onUpdated: (merchant: User) => void;
}

export function CaseritaSettingsModal({
  open,
  merchant,
  onClose,
  onUpdated,
}: CaseritaSettingsModalProps) {
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [zoneId, setZoneId] = useState(DEFAULT_EL_ALTO_ZONE_ID);
  const [address, setAddress] = useState("");
  const [schedule, setSchedule] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [personalQrUrl, setPersonalQrUrl] = useState("");
  const [uploadingField, setUploadingField] = useState<"avatar" | "qr" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStoreName(merchant.storeName || merchant.name);
    setStoreDescription(merchant.storeDescription || "");
    setZoneId(merchant.zoneId || DEFAULT_EL_ALTO_ZONE_ID);
    setAddress(merchant.address || "");
    setSchedule(merchant.schedule || "");
    setAvatarUrl(merchant.avatarUrl || "");
    setPersonalQrUrl(merchant.personalQrUrl || "");
    setError(null);
  }, [open, merchant]);

  if (!open) return null;

  const uploadImage = async (file: File, target: "avatar" | "qr") => {
    setError(null);
    try {
      setUploadingField(target);
      const compressed = await compressImageToWebP(file);
      const res = await fetch("/api/storage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bucket: target === "avatar" ? "avatars" : "casera-qr",
          dataUrl: compressed.dataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.publicUrl) {
        setError(sanitizeUserError(data.error));
        return;
      }
      if (target === "avatar") setAvatarUrl(data.publicUrl);
      else setPersonalQrUrl(data.publicUrl);
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setSaving(true);
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "merchant_update_settings",
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
          zoneId,
          address: address.trim(),
          schedule: schedule.trim(),
          avatarUrl,
          personalQrUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.merchant) {
        setError(sanitizeUserError(data.error));
        return;
      }
      onUpdated(data.merchant as User);
      onClose();
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Configurar mi puesto"
      className="fixed inset-0 z-50 bg-carbon/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <form
        onSubmit={handleSave}
        className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl eco-card p-5 space-y-4 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-brand text-xl font-extrabold eco-text">
            Configurar mi puesto
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-10 h-10 rounded-xl eco-inset flex items-center justify-center"
          >
            <X className="w-5 h-5" strokeWidth={2} />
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

        <div className="space-y-3">
          <input
            type="text"
            required
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            placeholder="Nombre de tu tienda *"
            className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
          />

          <select
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px] font-medium"
          >
            {EL_ALTO_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} ({z.district})
              </option>
            ))}
          </select>

          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Dirección o referencia exacta"
            className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
          />

          <input
            type="text"
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            placeholder="Horario (ej. Lun-Dom 07:30-19:30)"
            className="w-full min-h-[48px] px-3 rounded-xl eco-input text-[14px]"
          />

          <textarea
            rows={2}
            value={storeDescription}
            onChange={(e) => setStoreDescription(e.target.value)}
            placeholder="Describe qué vendes en tu puesto"
            className="w-full p-3 rounded-xl eco-input text-[14px]"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <label className="rounded-xl eco-inset p-3 text-center cursor-pointer text-[13px] font-medium flex flex-col items-center gap-1.5">
              <Camera className="w-5 h-5 eco-text-altiplano" strokeWidth={2} />
              <span>
                {uploadingField === "avatar"
                  ? "Comprimiendo..."
                  : avatarUrl
                  ? "Foto lista (cambiar)"
                  : "Foto de tu puesto"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadImage(f, "avatar");
                }}
              />
            </label>

            <label className="rounded-xl eco-inset p-3 text-center cursor-pointer text-[13px] font-medium flex flex-col items-center gap-1.5">
              <QrCode className="w-5 h-5 eco-text-altiplano" strokeWidth={2} />
              <span>
                {uploadingField === "qr"
                  ? "Comprimiendo..."
                  : personalQrUrl
                  ? "QR listo (cambiar)"
                  : "Subir tu QR personal"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadImage(f, "qr");
                }}
              />
            </label>
          </div>
        </div>

        <ThemeToggleSetting />

        <button
          type="submit"
          disabled={saving || uploadingField !== null}
          className="w-full min-h-[50px] rounded-xl eco-btn-cta font-brand text-[15px] font-bold disabled:opacity-60"
        >
          {saving ? "Guardando..." : "Guardar cambios"}
        </button>
      </form>
    </div>
  );
}
