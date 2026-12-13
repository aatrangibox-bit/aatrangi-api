import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export type OrderLineInput = {
  id: string;
  name: string;
  qty: number;
  price: number;
  lineTotal: number;
};

@Injectable()
export class OrdersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMine(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: { orderBy: { id: "asc" } } },
      orderBy: { createdAt: "desc" }
    });
  }

  findByIdIgnoreCase(id: string) {
    return this.prisma.order.findFirst({
      where: { id: { equals: id, mode: "insensitive" } },
      include: { items: { orderBy: { id: "asc" } } }
    });
  }

  updateStatus(id: string, status: string) {
    return this.prisma.order.update({ where: { id }, data: { status } });
  }

  async nextOrderId() {
    const [{ n }] = await this.prisma.$queryRaw<Array<{ n: bigint | number }>>`SELECT nextval('order_seq') AS n`;
    return "AAT-" + String(n);
  }

  createPlaced(data: {
    id: string;
    userId: string | null;
    name: string;
    email: string;
    phone?: string | null;
    address?: string | null;
    address2?: string | null;
    city?: string | null;
    state?: string | null;
    pin?: string | null;
    country?: string | null;
    notes?: string | null;
    shippingMethod?: string;
    paymentMethod?: string;
    billingSame?: boolean;
    billing?: Record<string, string | null> | null;
    subtotal: number;
    shipping: number;
    total: number;
    lines: OrderLineInput[];
  }) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          id: data.id,
          userId: data.userId,
          name: data.name,
          email: data.email,
          phone: data.phone || null,
          address: data.address || null,
          address2: data.address2 || null,
          city: data.city || null,
          state: data.state || null,
          pin: data.pin || null,
          country: data.country || "India",
          notes: data.notes || null,
          shippingMethod: data.shippingMethod || "standard",
          paymentMethod: data.paymentMethod || "demo",
          billingSame: data.billingSame !== false,
          billing: data.billing || undefined,
          subtotal: data.subtotal,
          shipping: data.shipping,
          total: data.total,
          status: "placed",
          items: {
            create: data.lines.map((line) => ({
              productId: line.id,
              name: line.name,
              qty: line.qty,
              price: line.price,
              lineTotal: line.lineTotal
            }))
          }
        }
      });
      for (const line of data.lines) {
        await tx.product.update({
          where: { id: line.id },
          data: { sold: { increment: line.qty } }
        });
      }
      return order;
    });
  }
}
