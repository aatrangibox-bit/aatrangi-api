import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { AddressesRepository, AddressInput } from "./addresses.repository";

@Injectable()
export class AddressesService {
  constructor(private readonly addressesRepository: AddressesRepository) {}

  list(userId: string) {
    return this.addressesRepository.list(userId);
  }

  async create(userId: string, body: AddressInput) {
    const data = cleanAddress(body);
    const count = await this.addressesRepository.count(userId);
    if (count >= 5) throw new BadRequestException("Five doors is plenty for this house.");
    return this.addressesRepository.create(userId, data);
  }

  async update(userId: string, id: string, body: AddressInput) {
    const row = await this.addressesRepository.findOwned(id, userId);
    if (!row) throw new NotFoundException("That address is not in this house.");
    return this.addressesRepository.update(id, userId, cleanAddress(body));
  }

  async setDefault(userId: string, id: string) {
    const row = await this.addressesRepository.findOwned(id, userId);
    if (!row) throw new NotFoundException("That address is not in this house.");
    return this.addressesRepository.setDefault(id, userId);
  }

  async remove(userId: string, id: string) {
    const row = await this.addressesRepository.findOwned(id, userId);
    if (!row) throw new NotFoundException("That address is not in this house.");
    await this.addressesRepository.delete(id);
    if (row.isDefault) {
      const rest = await this.addressesRepository.list(userId);
      if (rest[0]) await this.addressesRepository.setDefault(rest[0].id, userId);
    }
    return { ok: true };
  }
}

function cleanAddress(body: AddressInput): AddressInput {
  const name = String(body.name || "").trim();
  const address = String(body.address || "").trim();
  const city = String(body.city || "").trim();
  const pin = String(body.pin || "").trim();
  if (!name || !address || !city || !/^\d{6}$/.test(pin)) {
    throw new BadRequestException("Name, street, city and a 6-digit PIN, please.");
  }
  return {
    label: String(body.label || "Home").trim() || "Home",
    name,
    phone: body.phone ? String(body.phone).trim() : null,
    address,
    address2: body.address2 ? String(body.address2).trim() : null,
    city,
    state: body.state ? String(body.state).trim() : null,
    pin,
    country: String(body.country || "India").trim() || "India",
    isDefault: !!body.isDefault
  };
}
