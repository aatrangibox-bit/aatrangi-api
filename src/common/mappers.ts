import { Product as PrismaProduct, Review as PrismaReview, User as PrismaUser } from "@prisma/client";

type ProductRow = PrismaProduct & {
  vendor?: { id: string; name: string; city: string | null; tagline: string | null } | null;
};

type VendorRow = {
  id: string;
  name: string;
  tagline?: string | null;
  city?: string | null;
  story?: string | null;
  since?: string | null;
  image?: string | null;
  specialties?: string[];
};

type OrderWithItems = {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  address2?: string | null;
  city: string | null;
  state?: string | null;
  pin: string | null;
  country?: string | null;
  notes?: string | null;
  shippingMethod?: string;
  paymentMethod?: string;
  billingSame?: boolean;
  billing?: unknown;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  createdAt: Date;
  items?: Array<{
    productId: string | null;
    name: string;
    qty: number;
    price: number;
    lineTotal: number;
  }>;
};

function toDate(value: Date | string | null | undefined) {
  if (!value) return value;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

export function toProduct(row: ProductRow | null) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    shortDesc: row.shortDesc,
    description: row.description,
    price: Number(row.price),
    originalPrice: Number(row.originalPrice),
    rating: Number(row.rating),
    reviewCount: Number(row.reviewCount),
    sold: Number(row.sold),
    createdAt: toDate(row.createdAt),
    badge: row.badge,
    categories: row.categories || [],
    forWho: row.forWho || [],
    occasions: row.occasions || [],
    tags: row.tags || [],
    image: row.image,
    gallery: row.gallery || [],
    features: row.features || [],
    specs: (row.specs as Record<string, string>) || {},
    perfectFor: row.perfectFor || [],
    vendor: row.vendor
      ? { id: row.vendor.id, name: row.vendor.name, city: row.vendor.city, tagline: row.vendor.tagline }
      : null
  };
}

export type ProductDto = NonNullable<ReturnType<typeof toProduct>>;

export function toVendor(row: VendorRow | null, findCount = 0) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline || "",
    city: row.city || "",
    story: row.story || "",
    since: row.since || "",
    image: row.image || "",
    specialties: row.specialties || [],
    findCount
  };
}

export function toReview(row: Pick<PrismaReview, "name" | "city" | "stars" | "text">) {
  return { name: row.name, city: row.city, stars: Number(row.stars), text: row.text };
}

export function publicUser(row: PrismaUser | null) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    createdAt: row.createdAt
  };
}

export function toOrder(row: OrderWithItems | null) {
  if (!row) return null;
  return {
    id: row.id,
    user_id: row.userId,
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    address2: row.address2,
    city: row.city,
    state: row.state,
    pin: row.pin,
    country: row.country,
    notes: row.notes,
    shippingMethod: row.shippingMethod,
    paymentMethod: row.paymentMethod,
    billingSame: row.billingSame,
    billing: row.billing,
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    total: Number(row.total),
    status: row.status,
    created_at: row.createdAt,
    lines: (row.items || []).map((item) => ({
      id: item.productId,
      name: item.name,
      qty: item.qty,
      price: Number(item.price),
      lineTotal: Number(item.lineTotal)
    }))
  };
}
