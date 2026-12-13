import { Controller, Get } from "@nestjs/common";
import { GiftPersonsService } from "./gift-persons.service";

@Controller("gift-persons")
export class GiftPersonsController {
  constructor(private readonly giftPersonsService: GiftPersonsService) {}

  @Get()
  list() {
    return this.giftPersonsService.list();
  }
}
