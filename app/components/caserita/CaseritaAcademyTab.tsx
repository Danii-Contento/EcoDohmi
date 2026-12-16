"use client";

import React from "react";
import { Award, BookOpen, CheckCircle2, Circle, ExternalLink } from "lucide-react";
import { ACADEMY_CAPSULES } from "@/app/lib/academyCapsules";
import { ECODOHMI_COPY } from "@/app/lib/friendlyCopy";
import { AcademyCapsuleId } from "@/app/types/ecodohmi";

interface CaseritaAcademyTabProps {
  completedIds: AcademyCapsuleId[];
  isCertifiedCasera: boolean;
  busyCapsuleId: AcademyCapsuleId | null;
  onToggleCapsule: (capsuleId: AcademyCapsuleId, nextCompleted: boolean) => void;
}

/**
 * Pestaña "Aprende y Vende Más":
 * Tarjetas editoriales limpias sobre Crema Papel con barra de progreso en #1E4D2B,
 * pasos numerados en círculos #D96B27 y botón claro para completar.
 */
export function CaseritaAcademyTab({
  completedIds,
  isCertifiedCasera,
  busyCapsuleId,
  onToggleCapsule,
}: CaseritaAcademyTabProps) {
  const completedCount = completedIds.length;
  const totalCount = ACADEMY_CAPSULES.length;
  const pct = Math.round((completedCount / totalCount) * 100);

  return (
    <section aria-label="Aprende y Vende Más" className="space-y-4">
      <div className="rounded-2xl eco-card-altiplano p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium eco-text-altiplano">
              <BookOpen className="w-4 h-4" strokeWidth={2} />
              <span>Mini-Academia 3G · Lectura rápida</span>
            </span>
            <h2 className="font-brand text-xl sm:text-2xl font-extrabold eco-text">
              Aprende y Vende Más
            </h2>
          </div>

          <span className="px-3 py-1 rounded-full eco-inset font-brand text-[13px] font-bold eco-text tabular-nums">
            {completedCount}/{totalCount} leídas
          </span>
        </div>

        {/* Barra de progreso en Verde Altiplano (#1E4D2B) */}
        <div className="h-3 w-full rounded-full bg-crema border border-arena overflow-hidden">
          <div
            className="h-full bg-altiplano transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {isCertifiedCasera ? (
          <div className="rounded-xl bg-altiplano text-crema p-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-terracota text-white flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="text-[14px] leading-snug">
              Obtuviste la insignia{" "}
              <strong className="font-brand font-bold">
                {ECODOHMI_COPY.certifiedBadge}
              </strong>{" "}
              en tu perfil del mercado.
            </div>
          </div>
        ) : (
          <p className="text-[14px] eco-text-muted leading-relaxed">
            Marca las 4 cápsulas como leídas para desbloquear la insignia{" "}
            <strong className="eco-text font-medium">
              {ECODOHMI_COPY.certifiedBadge}
            </strong>{" "}
            en tu tienda.
          </p>
        )}
      </div>

      {/* Tarjetas editoriales con pasos numerados en círculos Terracota (#D96B27) */}
      <div className="space-y-3.5">
        {ACADEMY_CAPSULES.map((cap) => {
          const isDone = completedIds.includes(cap.id);
          const isBusy = busyCapsuleId === cap.id;

          return (
            <article
              key={cap.id}
              className={`rounded-2xl p-4 sm:p-5 space-y-3.5 ${
                isDone ? "eco-card-altiplano" : "eco-card"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[13px] font-medium eco-text-terracota tabular-nums block">
                    Cápsula {cap.number} · {cap.readTime}
                  </span>
                  <h3 className="font-brand text-lg font-bold eco-text leading-snug">
                    {cap.title}
                  </h3>
                  <p className="text-[14px] eco-text-muted leading-relaxed">
                    {cap.summary}
                  </p>
                </div>

                {isDone && (
                  <CheckCircle2
                    className="w-6 h-6 eco-text-altiplano shrink-0"
                    strokeWidth={2}
                    aria-label="Cápsula completada"
                  />
                )}
              </div>

              <ol className="space-y-2.5 rounded-2xl eco-inset p-3.5">
                {cap.steps.map((stepText, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-[14px] eco-text leading-relaxed">
                    <span className="w-7 h-7 rounded-full bg-terracota text-white font-brand text-[13px] font-extrabold tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="flex-1">{stepText}</span>
                  </li>
                ))}
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <a
                  href={cap.youtubeShortsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-3.5 rounded-xl eco-btn-ghost text-[13px] font-medium inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
                  <span>Ver consejo corto (YouTube Shorts)</span>
                </a>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onToggleCapsule(cap.id, !isDone)}
                  className={`min-h-[48px] px-4 rounded-xl text-[14px] font-medium inline-flex items-center gap-1.5 active:scale-95 transition disabled:opacity-60 ${
                    isDone ? "eco-btn-ghost" : "eco-btn-cta font-brand font-bold"
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 eco-text-altiplano" strokeWidth={2} />
                      <span>Completada</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4" strokeWidth={2} />
                      <span>{isBusy ? "Guardando..." : "Marcar como leída"}</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
