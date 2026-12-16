import {
  AcademyProgressItem,
  LoyaltyStamps,
  Order,
  Product,
  User,
} from "@/app/types/ecodohmi";
import { makeFoodIllustration } from "./demoIllustrations";

export interface StoredUserRecord extends User {
  passwordPin: string;
}

export interface MemoryStoreState {
  users: StoredUserRecord[];
  products: Product[];
  orders: Order[];
  academyProgress: AcademyProgressItem[];
  loyaltyStamps: LoyaltyStamps[];
}

export function getWeekBoundsIso(referenceDate = new Date()): {
  weekStart: string;
  weekEnd: string;
} {
  const d = new Date(referenceDate);
  const day = d.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return {
    weekStart: monday.toISOString().slice(0, 10),
    weekEnd: sunday.toISOString().slice(0, 10),
  };
}

function createInitialMemoryState(): MemoryStoreState {
  const now = new Date().toISOString();

  const users: StoredUserRecord[] = [
    {
      id: "usr-demo-vecino-01",
      role: "buyer",
      name: "Mateo Quispe (Demo)",
      zoneId: "ciudad-satelite",
      address: "Ciudad Satélite, Plan 405, Calle 3 #118",
      deliveryAddress: "Ciudad Satélite, Plan 405, Calle 3 #118",
      phone: "+59160000001",
      passwordPin: "1234",
      hasPin: true,
      profileCompleted: true,
      isLoggedIn: false,
      loyaltyPoints: 3,
      createdAt: now,
    },
    {
      id: "mer-demo-casera-01",
      role: "merchant",
      name: "Doña Rosa Mamani",
      slug: "dona-rosa-satelite",
      storeName: "Cocina de Doña Rosa",
      storeDescription:
        "Almuerzos caseros calientitos, api con pastel y abarrotes frescos en Ciudad Satélite (0% comisión).",
      zoneId: "ciudad-satelite",
      address: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      schedule: "Lun-Dom 07:30-19:30",
      phone: "+59170000002",
      passwordPin: "2468",
      hasPin: true,
      profileCompleted: true,
      isLoggedIn: false,
      isOpen: true,
      digitalKitPaid: true,
      digitalKitAmountBs: 40,
      digitalKitPaidAt: now,
      isCertifiedCasera: false,
      completedOrdersCount: 2,
      createdAt: now,
    },
    {
      id: "mer-demo-casera-02",
      role: "merchant",
      name: "Doña Elena Choque",
      slug: "panaderia-el-sol-ceja",
      storeName: "Horno El Sol de la Ceja",
      storeDescription:
        "Marraquetas crocantes, salteñas horneadas y masitas del día en Villa Dolores / La Ceja.",
      zoneId: "villa-dolores-ceja",
      address: "Villa Dolores, Calle 4 esquina Av. Antofagasta",
      schedule: "Lun-Sáb 06:30-20:00",
      phone: "+59170000004",
      passwordPin: "1122",
      hasPin: true,
      profileCompleted: true,
      isLoggedIn: false,
      isOpen: true,
      digitalKitPaid: false,
      digitalKitAmountBs: 0,
      isCertifiedCasera: true,
      completedOrdersCount: 4,
      createdAt: now,
    },
    {
      id: "rid-demo-rider-01",
      role: "rider",
      name: "Lucas Condori (Demo)",
      zoneId: "villa-dolores-ceja",
      address: "Villa Dolores, Calle 4 #50, El Alto",
      phone: "+59170000003",
      passwordPin: "4321",
      hasPin: true,
      profileCompleted: true,
      isLoggedIn: false,
      vehicleType: "moto_electrica",
      ciNumber: "DEMO-EA-001",
      riderVerified: true,
      completedOrdersCount: 1,
      createdAt: now,
    },
  ];

  const products: Product[] = [
    {
      id: "prd-demo-01",
      sellerId: "mer-demo-casera-01",
      sellerSlug: "dona-rosa-satelite",
      sellerName: "Cocina de Doña Rosa",
      sellerPhone: "+59170000002",
      sellerZoneId: "ciudad-satelite",
      sellerAddress: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      sellerSchedule: "Lun-Dom 07:30-19:30",
      sellerIsOpen: true,
      sellerIsCertified: false,
      name: "Almuerzo Completo Casero (Sopa + Segundo)",
      category: "Comida",
      priceBs: 16,
      imageUrl: makeFoodIllustration("bowl", "Almuerzo Casero"),
      description:
        "Sopa de maní o fideo del día + segundo con arroz, papa y llajwa fresca.",
      active: true,
      createdAt: now,
    },
    {
      id: "prd-demo-02",
      sellerId: "mer-demo-casera-01",
      sellerSlug: "dona-rosa-satelite",
      sellerName: "Cocina de Doña Rosa",
      sellerPhone: "+59170000002",
      sellerZoneId: "ciudad-satelite",
      sellerAddress: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      sellerSchedule: "Lun-Dom 07:30-19:30",
      sellerIsOpen: true,
      sellerIsCertified: false,
      name: "Combo Api Morado + 2 Pasteles de Queso",
      category: "Comida",
      priceBs: 12,
      imageUrl: makeFoodIllustration("cup", "Api con Pastel"),
      description:
        "Api calientito con canela y clavo de olor acompañado de pasteles recién hechos.",
      active: true,
      createdAt: now,
    },
    {
      id: "prd-demo-03",
      sellerId: "mer-demo-casera-01",
      sellerSlug: "dona-rosa-satelite",
      sellerName: "Cocina de Doña Rosa",
      sellerPhone: "+59170000002",
      sellerZoneId: "ciudad-satelite",
      sellerAddress: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      sellerSchedule: "Lun-Dom 07:30-19:30",
      sellerIsOpen: true,
      sellerIsCertified: false,
      name: "Canasta Básica de Abarrotes (Arroz + Fideo + Aceite)",
      category: "Abarrotes",
      priceBs: 34,
      imageUrl: makeFoodIllustration("bag", "Canasta Abarrotes"),
      description:
        "1 kg arroz grano de oro, 1 bolsa fideo y 900 ml aceite vegetal al precio de feria.",
      active: true,
      createdAt: now,
    },
    {
      id: "prd-demo-04",
      sellerId: "mer-demo-casera-02",
      sellerSlug: "panaderia-el-sol-ceja",
      sellerName: "Horno El Sol de la Ceja",
      sellerPhone: "+59170000004",
      sellerZoneId: "villa-dolores-ceja",
      sellerAddress: "Villa Dolores, Calle 4 esquina Av. Antofagasta",
      sellerSchedule: "Lun-Sáb 06:30-20:00",
      sellerIsOpen: true,
      sellerIsCertified: true,
      name: "Bolsa de 10 Marraquetas Crocantes",
      category: "Panadería",
      priceBs: 6,
      imageUrl: makeFoodIllustration("bread", "Marraquetas"),
      description:
        "Pan marraqueta recién salido del horno, entregado en bolsa limpia de papel.",
      active: true,
      createdAt: now,
    },
    {
      id: "prd-demo-05",
      sellerId: "mer-demo-casera-02",
      sellerSlug: "panaderia-el-sol-ceja",
      sellerName: "Horno El Sol de la Ceja",
      sellerPhone: "+59170000004",
      sellerZoneId: "villa-dolores-ceja",
      sellerAddress: "Villa Dolores, Calle 4 esquina Av. Antofagasta",
      sellerSchedule: "Lun-Sáb 06:30-20:00",
      sellerIsOpen: true,
      sellerIsCertified: true,
      name: "Pack de 4 Salteñas Jugosas de Pollo o Carne",
      category: "Panadería",
      priceBs: 24,
      imageUrl: makeFoodIllustration("pie", "4 Salteñas"),
      description:
        "Horneadas cada mañana con jugo bien sellado, empacadas para movilidad sin emisiones.",
      active: true,
      createdAt: now,
    },
  ];

  const orders: Order[] = [
    {
      id: "ord-demo-1001",
      orderCode: "DOH-1001",
      orderType: "store_order",
      productId: "prd-demo-01",
      productName: "Almuerzo Completo Casero (Sopa + Segundo)",
      quantity: 2,
      specialNotes: "Con bastante llajwa aparte, por favor.",
      sellerId: "mer-demo-casera-01",
      sellerName: "Cocina de Doña Rosa",
      sellerPhone: "+59170000002",
      buyerId: "usr-demo-vecino-01",
      buyerName: "Mateo Quispe (Demo)",
      buyerPhone: "+59160000001",
      fulfillmentType: "delivery",
      originZoneId: "ciudad-satelite",
      destinationZoneId: "plan-405-482",
      pickupAddress: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      deliveryAddress: "Plan 405, Calle 3 #118 (puerta verde)",
      referenceCapBs: 0,
      productSubtotalBs: 32,
      deliveryFeeBs: 11,
      paymentMethod: "casera_qr_direct",
      pickupPin: "3841",
      deliveryPin: "7294",
      pickupPinVerifiedAt: now,
      deliveryPinVerifiedAt: now,
      riderId: "rid-demo-rider-01",
      riderName: "Lucas Condori (Demo)",
      riderPhone: "+59170000003",
      vehicleType: "moto_electrica",
      status: "delivered",
      whatsappDispatchedAt: now,
      createdAt: now,
    },
    {
      id: "ord-demo-1004",
      orderCode: "DOH-1004",
      orderType: "store_order",
      productId: "prd-demo-02",
      productName: "Combo Api Morado + 2 Pasteles de Queso",
      quantity: 1,
      specialNotes: "",
      sellerId: "mer-demo-casera-01",
      sellerName: "Cocina de Doña Rosa",
      sellerPhone: "+59170000002",
      buyerId: "usr-demo-vecino-01",
      buyerName: "Mateo Quispe (Demo)",
      buyerPhone: "+59160000001",
      fulfillmentType: "pickup",
      originZoneId: "ciudad-satelite",
      destinationZoneId: "ciudad-satelite",
      pickupAddress: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      deliveryAddress: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      referenceCapBs: 0,
      productSubtotalBs: 12,
      deliveryFeeBs: 0,
      paymentMethod: "casera_qr_direct",
      pickupPin: "4410",
      deliveryPin: "4410",
      pickupPinVerifiedAt: now,
      deliveryPinVerifiedAt: now,
      riderId: null,
      riderName: null,
      riderPhone: null,
      vehicleType: "pickup",
      status: "delivered",
      whatsappDispatchedAt: now,
      createdAt: now,
    },
    {
      id: "ord-demo-1002",
      orderCode: "DOH-1002",
      orderType: "store_order",
      productId: "prd-demo-02",
      productName: "Combo Api Morado + 2 Pasteles de Queso",
      quantity: 1,
      specialNotes: "Bien calientito, esquina plaza Satélite.",
      sellerId: "mer-demo-casera-01",
      sellerName: "Cocina de Doña Rosa",
      sellerPhone: "+59170000002",
      buyerId: "usr-demo-vecino-01",
      buyerName: "Mateo Quispe (Demo)",
      buyerPhone: "+59160000001",
      fulfillmentType: "delivery",
      originZoneId: "ciudad-satelite",
      destinationZoneId: "ciudad-satelite",
      pickupAddress: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      deliveryAddress: "Ciudad Satélite, Plaza del Tinku #15",
      referenceCapBs: 0,
      productSubtotalBs: 12,
      deliveryFeeBs: 9,
      paymentMethod: "casera_qr_direct",
      pickupPin: "5129",
      deliveryPin: "8462",
      pickupPinVerifiedAt: null,
      deliveryPinVerifiedAt: null,
      riderId: null,
      riderName: null,
      riderPhone: null,
      vehicleType: "moto_electrica",
      status: "pending_pickup",
      whatsappDispatchedAt: now,
      createdAt: now,
    },
    {
      id: "ord-demo-1003",
      orderCode: "DOH-1003",
      orderType: "store_order",
      productId: "prd-demo-03",
      productName: "Canasta Básica de Abarrotes (Arroz + Fideo + Aceite)",
      quantity: 1,
      specialNotes: "Paso a recoger en 15 minutos sin fila.",
      sellerId: "mer-demo-casera-01",
      sellerName: "Cocina de Doña Rosa",
      sellerPhone: "+59170000002",
      buyerId: "usr-demo-vecino-01",
      buyerName: "Mateo Quispe (Demo)",
      buyerPhone: "+59160000001",
      fulfillmentType: "pickup",
      originZoneId: "ciudad-satelite",
      destinationZoneId: "ciudad-satelite",
      pickupAddress: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      deliveryAddress: "Ciudad Satélite, Av. Alfredo Sanjinés #42",
      referenceCapBs: 0,
      productSubtotalBs: 34,
      deliveryFeeBs: 0,
      paymentMethod: "casera_qr_direct",
      pickupPin: "6248",
      deliveryPin: "6248",
      pickupPinVerifiedAt: null,
      deliveryPinVerifiedAt: null,
      riderId: null,
      riderName: null,
      riderPhone: null,
      vehicleType: "pickup",
      status: "pending_pickup",
      whatsappDispatchedAt: now,
      createdAt: now,
    },
  ];

  const academyProgress: AcademyProgressItem[] = [
    { id: "aca-demo-01", merchantId: "mer-demo-casera-01", capsuleId: "foto-luz-natural", completed: true, completedAt: now },
    { id: "aca-demo-02", merchantId: "mer-demo-casera-02", capsuleId: "foto-luz-natural", completed: true, completedAt: now },
    { id: "aca-demo-03", merchantId: "mer-demo-casera-02", capsuleId: "empaque-bici", completed: true, completedAt: now },
    { id: "aca-demo-04", merchantId: "mer-demo-casera-02", capsuleId: "verificar-qr", completed: true, completedAt: now },
    { id: "aca-demo-05", merchantId: "mer-demo-casera-02", capsuleId: "estados-whatsapp", completed: true, completedAt: now },
  ];

  const loyaltyStamps: LoyaltyStamps[] = [
    {
      userId: "usr-demo-vecino-01",
      completedDeliveriesPoints: 3,
      lastOrderId: "ord-demo-1001",
      updatedAt: now,
    },
  ];

  return { users, products, orders, academyProgress, loyaltyStamps };
}

const globalMemory = globalThis as unknown as {
  ecoDohmiMemoryStore?: MemoryStoreState;
};

export function getMemoryStore(): MemoryStoreState {
  if (!globalMemory.ecoDohmiMemoryStore) {
    globalMemory.ecoDohmiMemoryStore = createInitialMemoryState();
  }
  return globalMemory.ecoDohmiMemoryStore;
}
