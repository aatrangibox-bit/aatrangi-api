import { Controller, Get } from "@nestjs/common";
import { OccasionsService } from "./occasions.service";

@Controller("occasions")
export class OccasionsController {
  constructor(private readonly occasionsService: OccasionsService) {}

  @Get()
  list() {
    return this.occasionsService.list();
  }
}
