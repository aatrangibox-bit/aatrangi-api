import { Injectable, NotFoundException } from "@nestjs/common";
import { VendorsRepository } from "./vendors.repository";
import { ProductsService } from "../products/products.service";
import { toVendor } from "../../common/mappers";

@Injectable()
export class VendorsService {
  constructor(
    private readonly vendorsRepository: VendorsRepository,
    private readonly productsService: ProductsService
  ) {}

  async list() {
    const rows = await this.vendorsRepository.findAll();
    return {
      vendors: rows.map((row) => toVendor(row, row._count.products))
    };
  }

  async getById(id: string) {
    const row = await this.vendorsRepository.findById(id);
    if (!row) throw new NotFoundException("That keeper is not in this house.");
    const listing = await this.productsService.list({ vendor: id });
    return {
      vendor: toVendor(row, listing.count),
      ...listing
    };
  }
}
