import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

const FALLBACK = {
  announcement: "✦ FREE SHIPPING ON ORDERS ABOVE ₹999 ✦",
  freeShippingAt: 999,
  shippingFee: 79,
  tagline: "Stay Weird. Stay Aatrangi.",
  inrPerSgd: 62
};

@Injectable()
export class MetaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMeta() {
    const row = await this.prisma.storeSetting.findUnique({ where: { key: "meta" } });
    return { ...FALLBACK, ...((row?.value as Partial<typeof FALLBACK> | null) || {}) };
  }
}
