import { Injectable } from "@nestjs/common";
import { GiftPersonsRepository } from "./gift-persons.repository";

@Injectable()
export class GiftPersonsService {
  constructor(private readonly giftPersonsRepository: GiftPersonsRepository) {}

  async list() {
    const rows = await this.giftPersonsRepository.findAll();
    return rows.map(({ id, label, text, image }) => ({ id, label, text, image }));
  }
}
