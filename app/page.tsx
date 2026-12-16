import Link from "next/link";
import {
  ArrowRight,
  Bike,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
} from "lucide-react";
import { EcoDohmiLogo } from "@/app/components/EcoDohmiLogo";
import { OmegaArcsBackdrop } from "@/app/components/OmegaArcsBackdrop";

export default function HomePage() {
  return (
    <main className="flex-1 w-full max-w-xl mx-auto px-4 py-6 sm:py-10 space-y-6">
      <header className="relative overflow-hidden eco-card rounded-2xl p-5 sm:p-6 space-y-5">
        <OmegaArcsBackdrop className="absolute -right-8 -bottom-6 w-52 h-36" />

        <div className="relative flex flex-col items-start gap-3">
          <EcoDohmiLogo variant="horizontal" size="lg" />
          <span className="inline-flex items-center px-3 py-1 rounded-full eco-alert-success text-[13px] font-medium">
            El Alto, Bolivia · 0% comisión sobre ventas
          </span>
        </div>

        <div className="relative space-y-2">
          <h1 className="font-brand text-2xl sm:text-3xl font-extrabold eco-text leading-tight">
            Las caseras de tu barrio, con tienda digital propia.
          </h1>
          <p className="text-[15px] eco-text-muted leading-relaxed">
            Comida casera, pan fresco y abarrotes a{" "}
            <strong className="eco-text font-medium">precios reales de puesto</strong>,
            un solo pago QR directo a la Casera, recoger en tienda (Bs 0) o envío en{" "}
            <strong className="eco-text font-medium">
              movilidad sin emisiones (motos eléctricas y bicicletas)
            </strong>.
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-2.5 pt-1 text-center">
          <div className="rounded-2xl eco-inset p-3">
            <span className="block font-brand text-xl font-extrabold eco-text-altiplano">
              0%
            </span>
            <span className="text-[13px] eco-text-muted">Comisión</span>
          </div>
          <div className="rounded-2xl eco-inset p-3">
            <span className="block font-brand text-xl font-extrabold eco-text-terracota">
              Bs 0 / 9–12
            </span>
            <span className="text-[13px] eco-text-muted">Tienda / Envío</span>
          </div>
          <div className="rounded-2xl eco-inset p-3">
            <span className="block font-brand text-xl font-extrabold eco-text">
              2 PIN
            </span>
            <span className="text-[13px] eco-text-muted">Entrega</span>
          </div>
        </div>
      </header>

      <section aria-label="Accesos principales" className="space-y-3">
        <Link
          href="/marketplace"
          className="eco-card-altiplano rounded-2xl p-4 flex items-center justify-between gap-3 active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-terracota text-white flex items-center justify-center shrink-0">
              <ShoppingBag className="w-6 h-6" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h2 className="font-brand text-lg font-bold eco-text">
                Pedir del barrio o Mandado Libre
              </h2>
              <p className="text-[14px] eco-text-muted">
                Explora puestos de El Alto y pide por WhatsApp.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-terracota shrink-0" strokeWidth={2} />
        </Link>

        <Link
          href="/panel-caserita"
          className="eco-card rounded-2xl p-4 flex items-center justify-between gap-3 active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-altiplano text-crema flex items-center justify-center shrink-0">
              <Store className="w-6 h-6" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h2 className="font-brand text-lg font-bold eco-text">Soy Casera</h2>
              <p className="text-[14px] eco-text-muted">
                Tu vitrina compartible, cuentas claras y academia 3G.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 eco-text-altiplano shrink-0" strokeWidth={2} />
        </Link>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/panel-rider"
            className="eco-card rounded-2xl p-4 flex items-center gap-3 active:scale-[0.99] transition"
          >
            <div className="w-11 h-11 rounded-xl eco-inset flex items-center justify-center shrink-0 eco-text-altiplano">
              <Bike className="w-5 h-5" strokeWidth={2} />
            </div>
            <div>
              <h2 className="font-brand text-base font-bold eco-text">
                Soy Repartidor
              </h2>
              <p className="text-[13px] eco-text-muted">
                Envíos con Doble PIN.
              </p>
            </div>
          </Link>

          <Link
            href="/perfil-usuario"
            className="eco-card rounded-2xl p-4 flex items-center gap-3 active:scale-[0.99] transition"
          >
            <div className="w-11 h-11 rounded-xl eco-inset flex items-center justify-center shrink-0 eco-text-terracota">
              <User className="w-5 h-5" strokeWidth={2} />
            </div>
            <div>
              <h2 className="font-brand text-base font-bold eco-text">Mi Perfil</h2>
              <p className="text-[13px] eco-text-muted">
                Pedidos y Puntos Dohmi.
              </p>
            </div>
          </Link>
        </div>
      </section>

      <footer className="rounded-2xl eco-card p-4 flex items-start gap-3 text-[13px] eco-text-muted">
        <ShieldCheck
          className="w-5 h-5 eco-text-altiplano shrink-0 mt-0.5"
          strokeWidth={2}
        />
        <p className="leading-relaxed">
          <strong className="eco-text font-medium">Trato directo y claro:</strong>{" "}
          pagas el producto directo a tu Casera (efectivo o su QR personal).
          EcoDohmi no retiene el dinero de las ventas.
        </p>
      </footer>
    </main>
  );
}
