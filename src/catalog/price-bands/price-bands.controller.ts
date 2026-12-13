import { Controller, Get } from "@nestjs/common";
import { PriceBandsService } from "./price-bands.service";

@Controller("price-bands")
export class PriceBandsController {
  constructor(private readonly priceBandsService: PriceBandsService) {}

  @Get()
  list() {
    return this.priceBandsService.list();
  }
}
