import { Module } from "@nestjs/common";
import { OccasionsController } from "./occasions.controller";
import { OccasionsService } from "./occasions.service";
import { OccasionsRepository } from "./occasions.repository";

@Module({
  controllers: [OccasionsController],
  providers: [OccasionsService, OccasionsRepository],
  exports: [OccasionsService, OccasionsRepository]
})
export class OccasionsModule {}
