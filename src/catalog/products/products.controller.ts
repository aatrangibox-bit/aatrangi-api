import { Controller, Get, Param, Query } from "@nestjs/common";
import { ProductsService, ProductQuery } from "./products.service";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  list(@Query() query: ProductQuery) {
    return this.productsService.list(query);
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.productsService.getById(id);
  }
}
