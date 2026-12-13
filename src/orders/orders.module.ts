import { Module } from "@nestjs/common";
import { OrdersController } from "./orders.controller";
import { OrdersService } from "./orders.service";
import { OrdersRepository } from "./orders.repository";
import { CatalogModule } from "../catalog/catalog.module";
import { UsersModule } from "../users/users.module";

@Module({
  imports: [CatalogModule, UsersModule],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersRepository],
  exports: [OrdersService, OrdersRepository]
})
export class OrdersModule {}
