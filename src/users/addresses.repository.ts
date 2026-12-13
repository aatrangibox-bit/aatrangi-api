import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export type AddressInput = {
  label?: string;
  name: string;
  phone?: string | null;
  address: string;
  address2?: string | null;
  city: string;
  state?: string | null;
  pin: string;
  country?: string;
  isDefault?: boolean;
};

@Injectable()
export class AddressesRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { label: "asc" }]
    });
  }

  count(userId: string) {
    return this.prisma.address.count({ where: { userId } });
  }

  findOwned(id: string, userId: string) {
    return this.prisma.address.findFirst({ where: { id, userId } });
  }

  async create(userId: string, data: AddressInput) {
    const count = await this.count(userId);
    const isDefault = count === 0 || !!data.isDefault;
    if (isDefault) {
      await this.prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return this.prisma.address.create({
      data: {
        userId,
        label: data.label || "Home",
        name: data.name,
        phone: data.phone || null,
        address: data.address,
        address2: data.address2 || null,
        city: data.city,
        state: data.state || null,
        pin: data.pin,
        country: data.country || "India",
        isDefault
      }
    });
  }

  async update(id: string, userId: string, data: AddressInput) {
    if (data.isDefault) {
      await this.prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return this.prisma.address.update({
      where: { id },
      data: {
        label: data.label || "Home",
        name: data.name,
        phone: data.phone || null,
        address: data.address,
        address2: data.address2 || null,
        city: data.city,
        state: data.state || null,
        pin: data.pin,
        country: data.country || "India",
        ...(data.isDefault ? { isDefault: true } : {})
      }
    });
  }

  async setDefault(id: string, userId: string) {
    await this.prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    return this.prisma.address.update({ where: { id }, data: { isDefault: true } });
  }

  delete(id: string) {
    return this.prisma.address.delete({ where: { id } });
  }
}
