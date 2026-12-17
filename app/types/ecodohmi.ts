export type StorageBucket =
  | "avatars"
  | "product-images"
  | "casera-qr"
  | "rider-verifications";

export type UserRole = "buyer" | "merchant" | "rider";

export type RiderVehicleType = "bicicleta" | "moto_electrica" | "pie";

export type ProductCategory =
  | "Comida"
  | "Panadería"
  | "Abarrotes"
  | "Frescos"
  | "Servicios";

export type FulfillmentType = "delivery" | "pickup";

export type OrderType = "store_order" | "mandado_libre";

export type DirectPaymentMethod = "cash_direct" | "casera_qr_direct";

export type OrderStatus =
  | "pending_pickup"
  | "in_transit"
  | "delivered"
  | "cancelled";

export type AcademyCapsuleId =
  | "foto-luz-natural"
  | "empaque-bici"
  | "verificar-qr"
  | "estados-whatsapp";

export type ZoneSector = "centro" | "norte" | "sur" | "oeste";

export interface ElAltoZone {
  id: string;
  name: string;
  district: string;
  sector: ZoneSector;
  neighbors: string[];
}

export interface User {
  id: string;
  role: UserRole;
  name: string;
  slug?: string | null;
  storeName?: string | null;
  storeDescription?: string;
  zoneId?: string | null;
  address?: string;
  deliveryAddress?: string;
  schedule?: string;
  avatarUrl?: string;
  personalQrUrl?: string;
  profileCompleted?: boolean;
  phone?: string;
  hasPin?: boolean;
  email?: string;
  isLoggedIn: boolean;
  isBlocked?: boolean;
  isOpen?: boolean;
  digitalKitPaid?: boolean;
  digitalKitAmountBs?: number;
  digitalKitPaidAt?: string | null;
  isCertifiedCasera?: boolean;
  completedOrdersCount?: number;
  ciNumber?: string;
  vehicleType?: RiderVehicleType;
  selfieUrl?: string;
  ciPhotoUrl?: string;
  riderVerified?: boolean;
  loyaltyPoints?: number;
  createdAt?: string;
}

export interface Product {
  id: string;
  sellerId: string;
  sellerSlug?: string | null;
  sellerName: string;
  sellerPhone?: string | null;
  sellerAvatarUrl?: string;
  sellerZoneId?: string | null;
  sellerAddress?: string;
  sellerSchedule?: string;
  sellerDescription?: string;
  sellerIsOpen?: boolean;
  sellerIsCertified?: boolean;
  sellerPersonalQrUrl?: string;
  name: string;
  category: ProductCategory;
  priceBs: number;
  imageUrl: string;
  description: string;
  active: boolean;
  createdAt: string;
}

export interface Order {
  id: string;
  orderCode: string;
  orderType: OrderType;
  productId?: string | null;
  productName: string;
  quantity: number;
  specialNotes?: string;
  sellerId?: string | null;
  sellerName: string;
  sellerPhone?: string | null;
  buyerId?: string | null;
  buyerName: string;
  buyerPhone?: string | null;
  fulfillmentType: FulfillmentType;
  originZoneId?: string | null;
  destinationZoneId?: string | null;
  pickupAddress: string;
  deliveryAddress: string;
  referenceCapBs: number;
  productSubtotalBs: number;
  deliveryFeeBs: number;
  paymentMethod: DirectPaymentMethod;
  pickupPin?: string;
  deliveryPin?: string;
  pickupPinVerifiedAt?: string | null;
  deliveryPinVerifiedAt?: string | null;
  riderId?: string | null;
  riderName?: string | null;
  riderPhone?: string | null;
  vehicleType?: string;
  status: OrderStatus;
  isSolidarityMeal?: boolean;
  solidarityExtraBs?: number;
  whatsappDispatchedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface SolidarityStats {
  totalMeals: number;
  solidarityMealOrdersCount: number;
  extraFundedMealsCount: number;
  totalExtraSupportBs: number;
  goalMeals: number;
}

export type PartnerApplicationRole = "rider" | "padrino";

export type PartnerApplicationStatus = "pending_visit" | "approved" | "rejected";

export interface PartnerApplication {
  id: string;
  userId?: string | null;
  applicationRole: PartnerApplicationRole;
  fullName: string;
  phone: string;
  ciNumber: string;
  zoneId: string;
  vehicleType?: RiderVehicleType | null;
  visitDate: string;
  visitSlot: string;
  bonusSchemeSummary: string;
  status: PartnerApplicationStatus;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  sellerId: string;
  sellerName: string;
  sellerZoneId?: string | null;
  sellerAddress?: string;
  sellerPersonalQrUrl?: string;
  name: string;
  priceBs: number;
  imageUrl: string;
  quantity: number;
}

export interface WeeklySalesSummary {
  weekStart: string;
  weekEnd: string;
  grossSalesBs: number;
  completedDeliveryCount: number;
  completedPickupCount: number;
  totalCompletedCount: number;
}

export interface AcademyProgressItem {
  id: string;
  merchantId: string;
  capsuleId: AcademyCapsuleId;
  completed: boolean;
  completedAt: string;
}

export interface LoyaltyStamps {
  userId: string;
  completedDeliveriesPoints: number;
  lastOrderId?: string | null;
  updatedAt: string;
}

export interface MandadoLibreInput {
  originZoneId: string;
  destinationZoneId: string;
  whatToCarry: string;
  pickupAddress: string;
  deliveryAddress: string;
  referenceCapBs: number;
  buyerName: string;
  buyerPhone: string;
}
