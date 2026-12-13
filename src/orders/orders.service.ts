import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { OrdersRepository } from "./orders.repository";
import { ProductsService } from "../catalog/products/products.service";
import { MetaService } from "../catalog/meta/meta.service";
import { UsersService } from "../users/users.service";
import { toOrder } from "../common/mappers";
import { AuthPayload } from "../common/decorators/current-user.decorator";

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly productsService: ProductsService,
    private readonly metaService: MetaService,
    private readonly usersService: UsersService
  ) {}

  async mine(userId: string) {
    const rows = await this.ordersRepository.findMine(userId);
    return { orders: rows.map(toOrder) };
  }

  async checkout(
    body: {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
      address2?: string;
      city?: string;
      state?: string;
      pin?: string;
      country?: string;
      notes?: string;
      shippingMethod?: string;
      paymentMethod?: string;
      billingSame?: boolean;
      billing?: {
        name?: string;
        phone?: string;
        address?: string;
        address2?: string;
        city?: string;
        state?: string;
        pin?: string;
        country?: string;
      };
      items?: Array<{ id: string; qty?: number }>;
    },
    auth?: AuthPayload
  ) {
    const {
      name,
      email,
      phone,
      address,
      address2,
      city,
      state,
      pin,
      country,
      notes,
      shippingMethod,
      paymentMethod,
      billingSame,
      billing,
      items
    } = body || {};
    if (!name || !email || !address || !city || !pin || !Array.isArray(items) || !items.length) {
      throw new BadRequestException("Missing checkout details");
    }
    if (billingSame === false && (!billing?.name || !billing?.address || !billing?.city || !billing?.pin)) {
      throw new BadRequestException("Missing billing details");
    }

    const lines: Array<{ id: string; name: string; qty: number; price: number; lineTotal: number }> = [];
    for (const row of items) {
      const product = await this.productsService.findMapped(row.id);
      if (!product) continue;
      const qty = Math.max(1, Number(row.qty) || 1);
      lines.push({
        id: product.id,
        name: product.name,
        qty,
        price: product.price,
        lineTotal: product.price * qty
      });
    }
    if (!lines.length) throw new BadRequestException("No valid products in bag");

    const meta = await this.metaService.get();
    const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0);
    const method = shippingMethod === "express" ? "express" : "standard";
    const shipping =
      method === "express" ? 149 : subtotal >= (meta.freeShippingAt || 999) ? 0 : meta.shippingFee || 79;
    const total = subtotal + shipping;
    const orderEmail = String(email).trim().toLowerCase();
    const pay =
      paymentMethod === "upi" || paymentMethod === "cod" || paymentMethod === "card" ? paymentMethod : "demo";

    let userId = auth?.id || null;
    if (!userId) {
      const found = await this.usersService.findByEmail(orderEmail);
      userId = found ? found.id : (await this.usersService.createGuest(name, orderEmail, phone || null)).id;
    }

    const shippingBlock = {
      name,
      phone: phone || null,
      address,
      address2: address2 || null,
      city,
      state: state || null,
      pin,
      country: country || "India"
    };
    const billingBlock =
      billingSame === false
        ? {
            name: billing!.name || name,
            phone: billing!.phone || phone || null,
            address: billing!.address || "",
            address2: billing!.address2 || null,
            city: billing!.city || "",
            state: billing!.state || null,
            pin: billing!.pin || "",
            country: billing!.country || country || "India"
          }
        : shippingBlock;

    const orderId = await this.ordersRepository.nextOrderId();
    await this.ordersRepository.createPlaced({
      id: orderId,
      userId,
      name,
      email: orderEmail,
      phone: phone || null,
      address,
      address2: address2 || null,
      city,
      state: state || null,
      pin,
      country: country || "India",
      notes: notes || null,
      shippingMethod: method,
      paymentMethod: pay,
      billingSame: billingSame !== false,
      billing: billingBlock,
      subtotal,
      shipping,
      total,
      lines
    });

    return {
      ok: true,
      order: { id: orderId, subtotal, shipping, total, lines, status: "placed", shippingMethod: method, paymentMethod: pay }
    };
  }

  async track(id: string) {
    const order = await this.ordersRepository.findByIdIgnoreCase(id);
    if (!order) {
      return {
        found: false,
        note: "No order with that id yet. Place a checkout and try the AAT- number you get."
      };
    }
    return {
      found: true,
      status: order.status,
      order: toOrder(order)
    };
  }

  async cancel(userId: string, id: string) {
    const order = await this.ordersRepository.findByIdIgnoreCase(id);
    if (!order || order.userId !== userId) {
      throw new NotFoundException("That packing slip is not in this house.");
    }
    if (order.status !== "placed") {
      throw new BadRequestException("This parcel has already left the packing table.");
    }
    const next = await this.ordersRepository.updateStatus(order.id, "cancelled");
    const full = await this.ordersRepository.findByIdIgnoreCase(next.id);
    return { ok: true, order: toOrder(full!) };
  }
}
