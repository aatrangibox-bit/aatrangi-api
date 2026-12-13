import { Injectable } from "@nestjs/common";
import { CategoriesRepository } from "./categories.repository";

@Injectable()
export class CategoriesService {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  async list() {
    const rows = await this.categoriesRepository.findAll();
    return rows.map(({ id, label, emoji, image, blurb }) => ({ id, label, emoji, image, blurb }));
  }
}
