import { Module } from "@nestjs/common";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";
import { UsersRepository } from "./users.repository";
import { AddressesController } from "./addresses.controller";
import { AddressesService } from "./addresses.service";
import { AddressesRepository } from "./addresses.repository";

@Module({
  controllers: [UsersController, AddressesController],
  providers: [UsersService, UsersRepository, AddressesService, AddressesRepository],
  exports: [UsersService, UsersRepository, AddressesService]
})
export class UsersModule {}
