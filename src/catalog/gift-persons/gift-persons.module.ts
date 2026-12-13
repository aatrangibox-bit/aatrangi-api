import { Module } from "@nestjs/common";
import { GiftPersonsController } from "./gift-persons.controller";
import { GiftPersonsService } from "./gift-persons.service";
import { GiftPersonsRepository } from "./gift-persons.repository";

@Module({
  controllers: [GiftPersonsController],
  providers: [GiftPersonsService, GiftPersonsRepository],
  exports: [GiftPersonsService, GiftPersonsRepository]
})
export class GiftPersonsModule {}
