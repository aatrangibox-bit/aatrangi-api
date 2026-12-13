import { Injectable } from "@nestjs/common";
import { MetaRepository } from "./meta.repository";

@Injectable()
export class MetaService {
  constructor(private readonly metaRepository: MetaRepository) {}

  get() {
    return this.metaRepository.findMeta();
  }
}
