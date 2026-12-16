import { Product, ProductCategory } from "@/app/types/ecodohmi";

export type MarketplaceCategoryKey = "all" | ProductCategory;

export interface MarketplaceCategoryOption {
  key: MarketplaceCategoryKey;
  label: string;
}

export const MARKETPLACE_CATEGORIES: ReadonlyArray<MarketplaceCategoryOption> = [
  { key: "all", label: "Todo" },
  { key: "Comida", label: "Comida" },
  { key: "Panadería", label: "Panadería" },
  { key: "Abarrotes", label: "Abarrotes" },
  { key: "Frescos", label: "Frescos" },
  { key: "Servicios", label: "Servicios" },
];

const VALID_CATEGORIES = new Set<ProductCategory>([
  "Comida",
  "Panadería",
  "Abarrotes",
  "Frescos",
  "Servicios",
]);

const BAKERY_KEYWORDS = [
  "pan",
  "marraqueta",
  "empanada",
  "saltena",
  "tucumana",
  "queque",
  "pastel",
  "huminta",
  "masita",
  "cunape",
  "api",
];

const GROCERY_KEYWORDS = [
  "arroz",
  "fideo",
  "azucar",
  "aceite",
  "harina",
  "abarrote",
  "lata",
  "sardina",
  "cafe",
  "te",
  "quinua",
];

const FRESH_KEYWORDS = [
  "fruta",
  "verdura",
  "papa",
  "tomate",
  "cebolla",
  "queso",
  "huevo",
  "leche",
  "palta",
  "choclo",
  "fresco",
];

const SERVICE_KEYWORDS = [
  "costura",
  "arreglo",
  "lavado",
  "limpieza",
  "reparacion",
  "servicio",
  "planchado",
];

export function normalizeFilterText(value?: string | null): string {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function inferProductCategory(product: Product): ProductCategory {
  if (product.category && VALID_CATEGORIES.has(product.category)) {
    return product.category;
  }
  const haystack = normalizeFilterText(`${product.name} ${product.description}`);
  if (BAKERY_KEYWORDS.some((kw) => haystack.includes(kw))) return "Panadería";
  if (GROCERY_KEYWORDS.some((kw) => haystack.includes(kw))) return "Abarrotes";
  if (FRESH_KEYWORDS.some((kw) => haystack.includes(kw))) return "Frescos";
  if (SERVICE_KEYWORDS.some((kw) => haystack.includes(kw))) return "Servicios";
  return "Comida";
}

export function getCategoryOption(
  category: ProductCategory
): MarketplaceCategoryOption {
  return (
    MARKETPLACE_CATEGORIES.find((c) => c.key === category) ??
    MARKETPLACE_CATEGORIES[1]
  );
}
