import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser, AuthPayload } from "../common/decorators/current-user.decorator";

@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get("orders/mine")
  @UseGuards(JwtAuthGuard)
  mine(@CurrentUser() user: AuthPayload) {
    return this.ordersService.mine(user.id);
  }

  @Post("checkout")
  checkout(
    @Body()
    body: {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
      address2?: string;
      city?: string;
      state?: string;
      pin?: string;
      country?: string;
      notes?: string;
      shippingMethod?: string;
      paymentMethod?: string;
      billingSame?: boolean;
      billing?: Record<string, string>;
      items?: Array<{ id: string; qty?: number }>;
    },
    @CurrentUser() user?: AuthPayload
  ) {
    return this.ordersService.checkout(body, user);
  }

  @Post("orders/:id/cancel")
  @UseGuards(JwtAuthGuard)
  cancel(@CurrentUser() user: AuthPayload, @Param("id") id: string) {
    return this.ordersService.cancel(user.id, id);
  }

  @Get("track/:id")
  track(@Param("id") id: string) {
    return this.ordersService.track(id);
  }
}
