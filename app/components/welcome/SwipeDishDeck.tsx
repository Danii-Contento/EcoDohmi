"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  MapPin,
  RotateCcw,
  Store,
  Utensils,
  X,
} from "lucide-react";
import { formatBs } from "@/app/lib/friendlyCopy";
import { getZoneName } from "@/app/lib/zonesElAlto";
import { Product } from "@/app/types/ecodohmi";

interface SwipeDishDeckProps {
  products: Product[];
  isLoading: boolean;
  onSelectDish: (product: Product) => void;
  onAlreadyKnowWhatIWant: () => void;
}

function SwipeCardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando platos del día"
      className="space-y-4"
    >
      <article className="rounded-2xl eco-card overflow-hidden">
        <div className="p-3 pb-0">
          <div className="relative aspect-[4/3] w-full rounded-xl eco-skeleton-block">
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              <div className="h-7 w-20 rounded-full eco-skeleton-block" />
              <div className="h-7 w-24 rounded-full eco-skeleton-block" />
            </div>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl eco-skeleton-block shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="h-4 w-40 rounded-lg eco-skeleton-block" />
              <div className="h-3.5 w-28 rounded-lg eco-skeleton-block" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="h-6 w-3/4 rounded-lg eco-skeleton-block" />
            <div className="h-4 w-full rounded-lg eco-skeleton-block" />
            <div className="h-4 w-5/6 rounded-lg eco-skeleton-block" />
          </div>

          <div className="pt-3 border-t border-arena flex items-end justify-between gap-3">
            <div className="space-y-1.5">
              <div className="h-3.5 w-28 rounded-md eco-skeleton-block" />
              <div className="h-7 w-20 rounded-lg eco-skeleton-block" />
            </div>
            <div className="h-7 w-28 rounded-full eco-skeleton-block" />
          </div>
        </div>
      </article>

      <div className="grid grid-cols-2 gap-3">
        <div className="h-[52px] rounded-2xl eco-skeleton-block" />
        <div className="h-[52px] rounded-2xl eco-skeleton-block" />
      </div>
    </div>
  );
}

export function SwipeDishDeck({
  products,
  isLoading,
  onSelectDish,
  onAlreadyKnowWhatIWant,
}: SwipeDishDeckProps) {
  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <SwipeCardSkeleton />
        <button
          type="button"
          onClick={onAlreadyKnowWhatIWant}
          className="w-full min-h-[44px] text-center text-[14px] font-brand font-bold eco-text-altiplano hover:underline inline-flex items-center justify-center gap-1.5"
        >
          <span>Ya sé lo que quiero</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-2xl eco-card p-6 text-center space-y-3">
        <Utensils className="w-8 h-8 mx-auto eco-text-altiplano" strokeWidth={2} />
        <h2 className="font-brand text-xl font-bold eco-text">
          Hoy las caseras preparan el menú
        </h2>
        <button
          type="button"
          onClick={onAlreadyKnowWhatIWant}
          className="px-5 min-h-[48px] rounded-xl eco-btn-cta font-brand text-[15px] font-bold inline-flex items-center justify-center gap-2"
        >
          <span>Ya sé lo que quiero</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>
    );
  }

  const deckFinished = index >= products.length;
  const current = !deckFinished ? products[index] : null;
  const next = !deckFinished && index + 1 < products.length ? products[index + 1] : null;

  const handlePass = () => {
    setDragX(0);
    setIndex((i) => i + 1);
  };

  const handleChoose = () => {
    if (!current) return;
    setDragX(0);
    onSelectDish(current);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    startXRef.current = e.clientX;
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!isDragging || startXRef.current === null) return;
    const delta = e.clientX - startXRef.current;
    setDragX(Math.max(-160, Math.min(160, delta)));
  };

  const onPointerEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    startXRef.current = null;
    if (dragX > 75) {
      handleChoose();
    } else if (dragX < -75) {
      handlePass();
    } else {
      setDragX(0);
    }
  };

  const likeOpacity = Math.min(1, Math.max(0, (dragX - 18) / 65));
  const passOpacity = Math.min(1, Math.max(0, (-dragX - 18) / 65));

  return (
    <div className="space-y-3.5">
      {deckFinished ? (
        <div className="rounded-2xl eco-card p-6 text-center space-y-4">
          <Utensils className="w-9 h-9 mx-auto eco-text-terracota" strokeWidth={2} />
          <div className="space-y-1">
            <h2 className="font-brand text-xl font-extrabold eco-text">
              Ya viste todos los platos sugeridos
            </h2>
            <p className="text-[14px] eco-text-muted">
              Puedes volver a deslizar o buscar directo tu puestito en el mercado.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setIndex(0)}
              className="min-h-[48px] px-4 rounded-xl eco-btn-ghost font-brand text-[14px] font-bold inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={2} />
              <span>Ver tarjetas otra vez</span>
            </button>
            <Link
              href="/marketplace"
              className="min-h-[48px] px-4 rounded-xl eco-btn-cta font-brand text-[14px] font-bold inline-flex items-center justify-center gap-2"
            >
              <span>Ver todo el Mercado</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      ) : (
        current && (
          <>
            <div className="relative">
              {/* Precarga ligera (solo 1 tarjeta por detrás para Modo Megas 3G) */}
              {next && (
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute inset-x-3 -bottom-2 h-8 rounded-2xl eco-card opacity-75 pointer-events-none"
                />
              )}

              <article
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                style={{
                  touchAction: "pan-y",
                  transform: `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`,
                  transition: isDragging ? "none" : "transform 0.22s ease-out",
                }}
                className="relative rounded-2xl eco-card overflow-hidden select-none cursor-grab active:cursor-grabbing"
              >
                <div className="p-3 pb-0">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-crema dark:bg-altiplano/30 border border-arena dark:border-altiplano">
                    {current.imageUrl ? (
                      <img
                        src={current.imageUrl}
                        alt={current.name}
                        draggable={false}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center eco-text-altiplano">
                        <Store className="w-10 h-10" strokeWidth={2} />
                      </div>
                    )}

                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full bg-altiplano text-crema text-[13px] font-medium">
                        {index + 1} / {products.length}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/95 dark:bg-altiplano text-carbon dark:text-crema border border-arena text-[13px] font-medium">
                        {current.category}
                      </span>
                    </div>

                    {likeOpacity > 0.05 && (
                      <span
                        style={{ opacity: likeOpacity }}
                        className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-altiplano text-crema font-brand text-[14px] font-extrabold border-2 border-crema"
                      >
                        ¡Lo quiero!
                      </span>
                    )}

                    {passOpacity > 0.05 && (
                      <span
                        style={{ opacity: passOpacity }}
                        className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-terracota text-white font-brand text-[14px] font-extrabold border-2 border-white"
                      >
                        Paso
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl eco-inset flex items-center justify-center eco-text-altiplano shrink-0">
                      <Store className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-brand text-[15px] font-bold eco-text-altiplano block truncate">
                        {current.sellerName}
                      </span>
                      <span className="text-[13px] eco-text-muted inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-terracota shrink-0" strokeWidth={2} />
                        <span>{getZoneName(current.sellerZoneId)}</span>
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h2 className="font-brand text-xl font-extrabold eco-text leading-snug">
                      {current.name}
                    </h2>
                    {current.description && (
                      <p className="text-[14px] eco-text-muted leading-relaxed line-clamp-2">
                        {current.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-arena flex items-end justify-between gap-2">
                    <div>
                      <span className="block text-[13px] eco-text-muted">
                        Precio real de puesto
                      </span>
                      <span className="font-brand text-2xl font-extrabold eco-text tabular-nums">
                        {formatBs(current.priceBs)}
                      </span>
                    </div>

                    <span className="px-3 py-1 rounded-full eco-alert-success text-[13px] font-medium shrink-0">
                      Recoger · Bs 0
                    </span>
                  </div>
                </div>
              </article>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handlePass}
                className="min-h-[52px] px-4 rounded-2xl eco-btn-ghost font-brand text-[15px] font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <X className="w-5 h-5 text-terracota" strokeWidth={2} aria-hidden="true" />
                <span>Paso</span>
              </button>
              <button
                type="button"
                onClick={handleChoose}
                className="min-h-[52px] px-4 rounded-2xl eco-btn-cta font-brand text-[15px] font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <Check className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                <span>¡Lo quiero!</span>
              </button>
            </div>
          </>
        )
      )}

      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={onAlreadyKnowWhatIWant}
          className="px-3 py-2 min-h-[44px] rounded-xl text-[14px] font-brand font-bold eco-text-altiplano hover:underline inline-flex items-center justify-center gap-1.5"
        >
          <span>Ya sé lo que quiero</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
