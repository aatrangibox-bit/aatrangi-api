import { Injectable } from "@nestjs/common";
import { PriceBandsRepository } from "./price-bands.repository";

@Injectable()
export class PriceBandsService {
  constructor(private readonly priceBandsRepository: PriceBandsRepository) {}

  async list() {
    const rows = await this.priceBandsRepository.findAll();
    return rows.map(({ id, label, minPrice, maxPrice }) => ({ id, label, min: minPrice, max: maxPrice }));
  }
}
