import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, Product as PrismaProduct } from "@prisma/client";
import { ProductsRepository } from "./products.repository";
import { ReviewsService } from "../reviews/reviews.service";
import { ProductDto, toProduct } from "../../common/mappers";

const SORTS: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  newest: { createdAt: "desc" },
  "price-asc": { price: "asc" },
  "price-desc": { price: "desc" },
  popular: { sold: "desc" },
  rating: { rating: "desc" }
};

function numOrNull(value: string | undefined) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

function parsePaging(pageValue?: string, limitValue?: string) {
  const pageNum = Number(pageValue);
  const limitNum = Number(limitValue);
  const hasPage = Number.isFinite(pageNum) && pageNum > 0;
  const hasLimit = Number.isFinite(limitNum) && limitNum > 0;
  if (!hasPage && !hasLimit) return null;
  return {
    page: hasPage ? Math.floor(pageNum) : 1,
    limit: hasLimit ? Math.min(48, Math.max(1, Math.floor(limitNum))) : 9
  };
}

function rankFeatured(rows: Array<PrismaProduct & { vendor?: ProductDto["vendor"] }>) {
  return rows
    .slice()
    .sort((a, b) => Number(!!b.badge) - Number(!!a.badge) || Number(b.rating) - Number(a.rating))
    .map((row) => toProduct(row)!);
}

function paginate(products: ProductDto[], paging: { page: number; limit: number }) {
  const count = products.length;
  const pages = Math.max(1, Math.ceil(count / paging.limit));
  const page = Math.min(paging.page, pages);
  return {
    count,
    page,
    pages,
    limit: paging.limit,
    products: products.slice((page - 1) * paging.limit, page * paging.limit)
  };
}

export type ProductQuery = {
  q?: string;
  category?: string;
  vendor?: string;
  minPrice?: string;
  maxPrice?: string;
  rating?: string;
  sort?: string;
  page?: string;
  limit?: string;
};

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly reviewsService: ReviewsService
  ) {}

  async list(filters: ProductQuery = {}) {
    const q = String(filters.q || "").trim();
    const category = String(filters.category || "").trim();
    const vendor = String(filters.vendor || "").trim();
    const minPrice = numOrNull(filters.minPrice);
    const maxPrice = numOrNull(filters.maxPrice);
    const rating = numOrNull(filters.rating);
    const sortKey = filters.sort;
    const AND: Prisma.ProductWhereInput[] = [];

    if (q) {
      const exact = q.toLowerCase();
      AND.push({
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { shortDesc: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
          { badge: { contains: q, mode: "insensitive" } },
          { categories: { has: exact } },
          { tags: { has: exact } },
          { forWho: { has: exact } },
          { occasions: { has: exact } },
          { vendor: { name: { contains: q, mode: "insensitive" } } },
          { vendor: { city: { contains: q, mode: "insensitive" } } }
        ]
      });
    }

    if (category) {
      const OR: Prisma.ProductWhereInput[] = [
        { categories: { has: category } },
        { forWho: { has: category } },
        { occasions: { has: category } }
      ];
      if (category === "party") {
        OR.push({ tags: { has: "party" } });
        OR.push({ occasions: { has: "wedding" } });
        OR.push({ id: { in: ["room-light", "polaroid-cam"] } });
      }
      AND.push({ OR });
    }

    if (vendor) AND.push({ vendorId: vendor });

    if (minPrice != null) AND.push({ price: { gte: minPrice } });
    if (maxPrice != null) AND.push({ price: { lte: maxPrice } });
    if (rating != null) AND.push({ rating: { gte: rating } });

    const where = AND.length ? { AND } : undefined;
    const orderBy = SORTS[sortKey || ""] || { rating: "desc" };
    const featured = !sortKey || !SORTS[sortKey];
    const paging = parsePaging(filters.page, filters.limit);

    if (!paging) {
      const rows = await this.productsRepository.findMany(where, orderBy);
      const products = featured ? rankFeatured(rows) : rows.map((row) => toProduct(row)!);
      return { count: products.length, page: 1, pages: 1, limit: products.length || 9, products };
    }

    if (featured) {
      const rows = await this.productsRepository.findMany(where, { rating: "desc" });
      const products = rankFeatured(rows);
      return paginate(products, paging);
    }

    const count = await this.productsRepository.count(where);
    const pages = Math.max(1, Math.ceil(count / paging.limit));
    const page = Math.min(paging.page, pages);
    const rows = await this.productsRepository.findMany(where, orderBy, (page - 1) * paging.limit, paging.limit);
    return { count, page, pages, limit: paging.limit, products: rows.map((row) => toProduct(row)!) };
  }

  async getById(id: string) {
    const product = toProduct(await this.productsRepository.findById(id));
    if (!product) throw new NotFoundException("Product not found");
    const [related, keeperFinds, reviews] = await Promise.all([
      this.related(product),
      product.vendor
        ? this.productsRepository.findByVendor(product.vendor.id, product.id).then((rows) => rows.slice(0, 4).map((row) => toProduct(row)!))
        : Promise.resolve([]),
      this.reviewsService.forProduct(product.id)
    ]);
    return { product, related, keeperFinds, reviews };
  }

  async findMapped(id: string) {
    return toProduct(await this.productsRepository.findById(id));
  }

  async related(product: ProductDto, limit = 4) {
    const rows = await this.productsRepository.findAllExcept(product.id);
    const wanted = new Set(product.categories || []);
    return rows
      .map((row) => ({
        row,
        overlap: (row.categories || []).filter((c) => wanted.has(c)).length
      }))
      .sort((a, b) => b.overlap - a.overlap || Number(b.row.rating) - Number(a.row.rating))
      .slice(0, limit)
      .map((x) => toProduct(x.row)!);
  }
}
