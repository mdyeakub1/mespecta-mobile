import type { Product, Production } from "@/types";

function normalize(value?: string | null) {
  return value?.trim().toLowerCase() ?? "";
}

export function productLabel(product: Product) {
  const code = product.code?.trim();
  const title = product.name?.trim();
  if (code && title && normalize(code) !== normalize(title)) return `${code} / ${title}`;
  return code || title || "Product";
}

export function productionProductLabel(production: Production) {
  const code = production.productCode?.trim();
  const title = production.productName?.trim();
  if (code && title && normalize(code) !== normalize(title)) return `${code} / ${title}`;
  return code || title || "Production";
}
