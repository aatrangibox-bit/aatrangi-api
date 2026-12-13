import { Controller, Get, Param } from "@nestjs/common";
import { VendorsService } from "./vendors.service";

@Controller("vendors")
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @Get()
  list() {
    return this.vendorsService.list();
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.vendorsService.getById(id);
  }
}
