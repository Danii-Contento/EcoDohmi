"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, RotateCcw, Store, Utensils, X } from "lucide-react";
import { formatBs } from "@/app/lib/friendlyCopy";
import { Product } from "@/app/types/ecodohmi";

interface SwipeDishDeckProps {
  products: Product[];
  isLoading: boolean;
  onSelectDish: (product: Product) => void;
  onAlreadyKnowWhatIWant?: () => void;
  heading?: string;
  subtitle?: string;
}

function SwipeCardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando platos del día"
      className="flex flex-col items-center"
    >
      <div className="relative w-full pb-3">
        <div
          aria-hidden="true"
          className="absolute inset-x-2 bottom-1.5 top-2 rounded-[28px] eco-card opacity-90 pointer-events-none"
        />
        <div className="relative w-full aspect-[4/5] max-h-[470px] rounded-[28px] eco-card overflow-hidden">
          <div className="w-full h-full eco-skeleton-block" />
        </div>
      </div>

      <div className="flex items-center justify-center gap-3.5 pt-5">
        <div className="w-14 h-14 rounded-full eco-skeleton-block" />
        <div className="h-14 w-44 rounded-full eco-skeleton-block" />
      </div>
    </div>
  );
}

export function SwipeDishDeck({
  products,
  isLoading,
  onSelectDish,
}: SwipeDishDeckProps) {
  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef<number | null>(null);

  if (isLoading) {
    return <SwipeCardSkeleton />;
  }

  if (products.length === 0) {
    return (
      <div className="rounded-[28px] eco-card p-6 text-center space-y-4">
        <Utensils className="w-9 h-9 mx-auto eco-text-altiplano" strokeWidth={2} />
        <h1 className="font-brand text-headline-md eco-text">
          Hoy las caseras preparan el menú
        </h1>
        <Link
          href="/marketplace"
          className="h-12 px-6 rounded-full eco-btn-cta font-brand text-label-lg inline-flex items-center justify-center gap-2"
        >
          <span>Ir al mercado</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const deckFinished = index >= products.length;
  const current = !deckFinished ? products[index] ?? null : null;
  const hasNext = !deckFinished && index + 1 < products.length;
  const hasThird = !deckFinished && index + 2 < products.length;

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

  if (deckFinished || !current) {
    return (
      <div className="rounded-[28px] eco-card p-6 text-center space-y-4">
        <Utensils className="w-9 h-9 mx-auto eco-text-terracota" strokeWidth={2} />
        <div className="space-y-1">
          <h1 className="font-brand text-headline-md eco-text">
            Ya viste todos los platos de hoy
          </h1>
          <p className="text-body-md eco-text-muted">
            Puedes volver a verlos o explorar todo el mercado.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setIndex(0)}
            className="w-full sm:w-auto min-h-[48px] px-5 rounded-full eco-btn-ghost font-brand text-label-lg inline-flex items-center justify-center gap-2 transition duration-state-change ease-state-change active:scale-[0.98]"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            <span>Ver tarjetas otra vez</span>
          </button>
          <Link
            href="/marketplace"
            className="w-full sm:w-auto min-h-[48px] px-6 rounded-full eco-btn-cta font-brand text-label-lg inline-flex items-center justify-center gap-2 transition duration-state-change ease-state-change active:scale-[0.98]"
          >
            <span>Ir al mercado</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full pb-3">
        {hasThird && (
          <div
            aria-hidden="true"
            className="absolute inset-x-4 bottom-0 top-4 rounded-[28px] eco-card opacity-70 pointer-events-none"
          />
        )}
        {hasNext && (
          <div
            aria-hidden="true"
            className="absolute inset-x-2 bottom-1.5 top-2 rounded-[28px] eco-card opacity-90 pointer-events-none"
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
            transition: isDragging
              ? "none"
              : "transform 220ms cubic-bezier(0.2, 0, 0, 1)",
          }}
          className="relative w-full aspect-[4/5] max-h-[470px] rounded-[28px] eco-card overflow-hidden select-none cursor-grab active:cursor-grabbing shadow-card-lift"
        >
          {current.imageUrl ? (
            <img
              src={current.imageUrl}
              alt={current.name}
              draggable={false}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-crema dark:bg-altiplano/30 eco-text-altiplano">
              <Store className="w-12 h-12" strokeWidth={2} aria-hidden="true" />
            </div>
          )}

          {likeOpacity > 0.05 && (
            <span
              style={{ opacity: likeOpacity }}
              className="absolute top-4 left-4 px-4 py-1.5 rounded-full bg-altiplano text-crema font-brand text-[14px] font-extrabold border-2 border-crema shadow-card-soft"
            >
              ¡Lo quiero!
            </span>
          )}

          {passOpacity > 0.05 && (
            <span
              style={{ opacity: passOpacity }}
              className="absolute top-4 right-4 px-4 py-1.5 rounded-full bg-terracota text-white font-brand text-[14px] font-extrabold border-2 border-white shadow-card-soft"
            >
              Paso
            </span>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-carbon from-60% via-carbon/95 via-80% to-transparent"
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-6 pt-10 flex flex-col items-center text-center">
            <h1 className="font-brand text-[22px] sm:text-[24px] leading-[28px] tracking-[-0.3px] font-extrabold text-white text-center text-balance drop-shadow-sm">
              {current.name}
            </h1>
            <p className="mt-1.5 flex items-center justify-center gap-1.5 text-[14px] font-medium text-crema/95 tabular-nums">
              <span className="truncate max-w-[210px]">{current.sellerName}</span>
              <span aria-hidden="true">·</span>
              <strong className="font-brand font-extrabold text-white shrink-0">
                {formatBs(current.priceBs)}
              </strong>
            </p>
          </div>
        </article>
      </div>

      <div className="flex items-center justify-center gap-3.5 pt-5">
        <button
          type="button"
          onClick={handlePass}
          aria-label="Pasar plato"
          className="w-14 h-14 rounded-full eco-card hover:border-terracota text-terracota inline-flex items-center justify-center shadow-card-soft active:scale-95 transition duration-state-change ease-state-change"
        >
          <X className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleChoose}
          className="h-14 px-8 rounded-full bg-terracota hover:bg-terracota-dark text-white font-brand text-[16px] font-extrabold inline-flex items-center justify-center gap-2.5 shadow-card-soft active:scale-95 transition duration-state-change ease-state-change"
        >
          <span>¡Lo quiero!</span>
          <Heart className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
