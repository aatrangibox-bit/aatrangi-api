import { Injectable } from "@nestjs/common";
import { OccasionsRepository } from "./occasions.repository";

@Injectable()
export class OccasionsService {
  constructor(private readonly occasionsRepository: OccasionsRepository) {}

  async list() {
    const rows = await this.occasionsRepository.findAll();
    return rows.map(({ id, label, image, featured }) => ({ id, label, image, featured }));
  }
}
