import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ReviewsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findFeatured() {
    return this.prisma.review.findMany({
      where: { featured: true },
      orderBy: { id: "asc" },
      select: { name: true, city: true, stars: true, text: true }
    });
  }

  findByProductId(productId: string) {
    return this.prisma.review.findMany({
      where: { productId },
      orderBy: { id: "asc" },
      take: 6,
      select: { name: true, city: true, stars: true, text: true }
    });
  }
}
