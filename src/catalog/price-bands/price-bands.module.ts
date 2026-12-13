import { Module } from "@nestjs/common";
import { PriceBandsController } from "./price-bands.controller";
import { PriceBandsService } from "./price-bands.service";
import { PriceBandsRepository } from "./price-bands.repository";

@Module({
  controllers: [PriceBandsController],
  providers: [PriceBandsService, PriceBandsRepository],
  exports: [PriceBandsService, PriceBandsRepository]
})
export class PriceBandsModule {}
