import { Injectable } from "@nestjs/common";
import { ReviewsRepository } from "./reviews.repository";
import { toReview } from "../../common/mappers";

@Injectable()
export class ReviewsService {
  constructor(private readonly reviewsRepository: ReviewsRepository) {}

  async featured() {
    const rows = await this.reviewsRepository.findFeatured();
    return rows.map(toReview);
  }

  async forProduct(productId: string) {
    const rows = await this.reviewsRepository.findByProductId(productId);
    return rows.map(toReview);
  }
}
