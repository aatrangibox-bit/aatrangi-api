import { Injectable } from "@nestjs/common";
import { HealthRepository } from "./health.repository";

@Injectable()
export class HealthService {
  constructor(private readonly healthRepository: HealthRepository) {}

  async check() {
    await this.healthRepository.ping();
    return { ok: true, brand: "Aatrangi", db: true, prisma: true, nest: true };
  }
}
