"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  Shield,
  Store,
  Users,
} from "lucide-react";
import { AppTopBar } from "@/app/components/AppTopBar";
import { AdminAccountsTab } from "@/app/components/admin/AdminAccountsTab";
import { AdminCatalogTab } from "@/app/components/admin/AdminCatalogTab";
import { AdminDesignPreviewTab } from "@/app/components/admin/AdminDesignPreviewTab";
import { AdminOrdersTab } from "@/app/components/admin/AdminOrdersTab";
import { sanitizeUserError } from "@/app/lib/friendlyCopy";
import {
  Order,
  PartnerApplication,
  PartnerApplicationStatus,
  Product,
  ProductCategory,
  User,
} from "@/app/types/ecodohmi";

type AdminTab = "design" | "catalog" | "accounts" | "orders";

export default function AdminMasterPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [pin, setPin] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("design");

  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [applications, setApplications] = useState<PartnerApplication[]>([]);

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const applyPayload = (data: Record<string, unknown>) => {
    setAuthenticated(Boolean(data.authenticated));
    if (Array.isArray(data.users)) setUsers(data.users as User[]);
    if (Array.isArray(data.products)) setProducts(data.products as Product[]);
    if (Array.isArray(data.orders)) setOrders(data.orders as Order[]);
    if (Array.isArray(data.applications)) {
      setApplications(data.applications as PartnerApplication[]);
    }
  };

  const loadAdmin = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch("/api/admin", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(sanitizeUserError(data.error));
      } else {
        applyPayload(data);
      }
    } catch (err) {
      setError(sanitizeUserError(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdmin();
  }, [loadAdmin]);

  const runAction = async (
    key: string,
    payload: Record<string, unknown>,
    successMsg?: string
  ): Promise<boolean> => {
    setError(null);
    setNotice(null);
    try {
      setBusyKey(key);
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(sanitizeUserError(data.error));
        return false;
      }
      applyPayload(data);
      if (successMsg) setNotice(successMsg);
      return true;
    } catch (err) {
      setError(sanitizeUserError(err));
      return false;
    } finally {
      setBusyKey(null);
    }
  };

  const merchants = useMemo(
    () => users.filter((u) => u.role === "merchant"),
    [users]
  );
  const ridersCount = useMemo(
    () => users.filter((u) => u.role === "rider").length,
    [users]
  );
  const blockedCount = useMemo(
    () => users.filter((u) => Boolean(u.isBlocked)).length,
    [users]
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await runAction("login", { action: "admin_login", pin });
    if (ok) setPin("");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppTopBar />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-4 pb-8 flex flex-col gap-4">
        {isLoading ? (
          <div className="h-48 rounded-2xl eco-card animate-pulse" />
        ) : !authenticated ? (
          <form
            onSubmit={handleLogin}
            className="max-w-md w-full mx-auto rounded-2xl eco-card p-6 space-y-4 mt-4"
          >
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 mx-auto rounded-full bg-altiplano text-crema flex items-center justify-center">
                <Shield className="w-6 h-6" strokeWidth={2} />
              </div>
              <h1 className="font-brand text-headline-lg eco-text">
                Perfil Maestro de Administración
              </h1>
              <p className="text-body-sm eco-text-muted">
                Control de pantallas, puestos, productos, riders y cuentas.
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

            <div className="space-y-1.5">
              <label htmlFor="admin-pin" className="block text-[13px] font-medium eco-text">
                PIN maestro
              </label>
              <div className="flex items-center rounded-xl eco-input px-3">
                <Lock className="w-4 h-4 eco-text-altiplano mr-2 shrink-0" strokeWidth={2} />
                <input
                  id="admin-pin"
                  type="password"
                  inputMode="numeric"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="PIN maestro"
                  className="flex-1 min-h-[46px] bg-transparent text-[16px] font-brand font-bold tracking-[0.2em] focus:outline-none"
                />
              </div>
              <p className="text-[13px] eco-text-muted">
                PIN inicial de prueba: <strong>0000</strong> (configurable con{" "}
                <code>ECODOHMI_ADMIN_PIN</code>).
              </p>
            </div>

            <button
              type="submit"
              disabled={busyKey === "login"}
              className="w-full min-h-[48px] rounded-full eco-btn-cta font-brand text-[15px] font-bold"
            >
              {busyKey === "login" ? "Verificando..." : "Entrar al Panel Maestro"}
            </button>
          </form>
        ) : (
          <>
            <header className="rounded-2xl bg-altiplano text-crema px-4 py-4 shadow-card-soft space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[13px] text-crema/90">
                    <Shield className="w-4 h-4" strokeWidth={2} />
                    <span>Perfil Maestro EcoDohmi</span>
                  </span>
                  <h1 className="font-brand text-headline-lg text-white">
                    Centro de Control General
                  </h1>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadAdmin()}
                    className="px-3.5 min-h-[38px] rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-crema text-[13px] font-medium inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4" strokeWidth={2} />
                    <span>Actualizar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void runAction("logout", { action: "admin_logout" })}
                    className="px-3.5 min-h-[38px] rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-crema text-[13px] font-medium inline-flex items-center gap-1.5"
                  >
                    <LogOut className="w-4 h-4" strokeWidth={2} />
                    <span>Salir</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[13px] tabular-nums">
                {[
                  { label: "Puestos", value: merchants.length },
                  { label: "Productos", value: products.length },
                  { label: "Riders", value: ridersCount },
                  { label: "Bloqueadas", value: blockedCount },
                  { label: "Pedidos", value: orders.length },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-white/15 border border-white/20 px-3 py-2"
                  >
                    <span className="block text-crema/85">{stat.label}</span>
                    <strong className="font-brand text-headline-md text-white">
                      {stat.value}
                    </strong>
                  </div>
                ))}
              </div>
            </header>

            {notice && (
              <div className="p-3 rounded-2xl eco-alert-success text-[13px] font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{notice}</span>
              </div>
            )}
            {error && (
              <div
                role="alert"
                className="p-3 rounded-2xl eco-alert-error text-[13px] font-medium flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{error}</span>
              </div>
            )}

            <nav
              aria-label="Secciones de administración"
              className="rounded-2xl eco-card p-1.5 grid grid-cols-2 sm:grid-cols-4 gap-1.5"
            >
              {(
                [
                  { id: "design", label: "Pantallas y Diseño", Icon: Eye },
                  { id: "catalog", label: "Puestos y Productos", Icon: Store },
                  { id: "accounts", label: "Cuentas y Riders", Icon: Users },
                  { id: "orders", label: "Pedidos", Icon: Package },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`min-h-[44px] px-3 rounded-xl text-[13px] inline-flex items-center justify-center gap-1.5 transition ${
                      active
                        ? "bg-terracota text-white font-brand font-bold"
                        : "eco-text-muted hover:eco-text font-medium"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            {activeTab === "design" && (
              <AdminDesignPreviewTab merchants={merchants} />
            )}

            {activeTab === "catalog" && (
              <AdminCatalogTab
                merchants={merchants}
                products={products}
                busyKey={busyKey}
                onCreateProduct={(payload: {
                  sellerId: string;
                  name: string;
                  priceBs: number;
                  category: ProductCategory;
                  description: string;
                  imageUrl?: string;
                }) =>
                  runAction(
                    "create_product",
                    { action: "create_product", ...payload },
                    "Producto publicado."
                  )
                }
                onDeleteProduct={(productId) =>
                  void runAction(
                    `delprod-${productId}`,
                    { action: "delete_product", productId },
                    "Producto eliminado."
                  )
                }
                onDeleteStore={(merchantId) =>
                  void runAction(
                    `delstore-${merchantId}`,
                    { action: "delete_store", merchantId },
                    "Puesto eliminado."
                  )
                }
                onToggleStoreOpen={(merchantId, isOpen) =>
                  void runAction(
                    `open-${merchantId}`,
                    { action: "toggle_store_open", merchantId, isOpen },
                    isOpen ? "Tienda abierta." : "Tienda cerrada."
                  )
                }
                onToggleStoreCertified={(merchantId, certified) =>
                  void runAction(
                    `cert-${merchantId}`,
                    { action: "toggle_store_certified", merchantId, certified },
                    "Estado de certificación actualizado."
                  )
                }
                onToggleBlockUser={(userId, blocked) =>
                  void runAction(
                    `block-${userId}`,
                    { action: "toggle_block_user", userId, blocked },
                    blocked ? "Cuenta bloqueada." : "Cuenta desbloqueada."
                  )
                }
              />
            )}

            {activeTab === "accounts" && (
              <AdminAccountsTab
                users={users}
                applications={applications}
                busyKey={busyKey}
                onToggleBlockUser={(userId, blocked) =>
                  void runAction(
                    `block-${userId}`,
                    { action: "toggle_block_user", userId, blocked },
                    blocked ? "Cuenta bloqueada." : "Cuenta desbloqueada."
                  )
                }
                onUpdateApplicationStatus={(
                  appId: string,
                  status: PartnerApplicationStatus
                ) =>
                  void runAction(
                    `app-${appId}`,
                    { action: "update_application_status", appId, status },
                    "Solicitud actualizada."
                  )
                }
              />
            )}

            {activeTab === "orders" && <AdminOrdersTab orders={orders} />}
          </>
        )}
      </main>
    </div>
  );
}
