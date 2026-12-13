import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { AddressesService } from "./addresses.service";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser, AuthPayload } from "../common/decorators/current-user.decorator";

@Controller("addresses")
@UseGuards(JwtAuthGuard)
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Get()
  list(@CurrentUser() user: AuthPayload) {
    return this.addressesService.list(user.id).then((addresses) => ({ addresses }));
  }

  @Post()
  create(@CurrentUser() user: AuthPayload, @Body() body: Record<string, string | boolean>) {
    return this.addressesService.create(user.id, body as never).then((address) => ({ ok: true, address }));
  }

  @Patch(":id")
  update(@CurrentUser() user: AuthPayload, @Param("id") id: string, @Body() body: Record<string, string | boolean>) {
    return this.addressesService.update(user.id, id, body as never).then((address) => ({ ok: true, address }));
  }

  @Post(":id/default")
  setDefault(@CurrentUser() user: AuthPayload, @Param("id") id: string) {
    return this.addressesService.setDefault(user.id, id).then((address) => ({ ok: true, address }));
  }

  @Delete(":id")
  remove(@CurrentUser() user: AuthPayload, @Param("id") id: string) {
    return this.addressesService.remove(user.id, id);
  }
}
