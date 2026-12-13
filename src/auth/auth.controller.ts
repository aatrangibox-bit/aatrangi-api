import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  register(@Body() body: { name?: string; email?: string; password?: string }) {
    return this.authService.register(body.name || "", body.email || "", body.password || "");
  }

  @Post("login")
  login(@Body() body: { email?: string; password?: string }) {
    return this.authService.login(body.email || "", body.password || "");
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: { id: string }) {
    return this.authService.me(user.id);
  }

  @Patch("me")
  @UseGuards(JwtAuthGuard)
  updateMe(
    @CurrentUser() user: { id: string },
    @Body() body: { name?: string; email?: string; phone?: string }
  ) {
    return this.authService.updateProfile(user.id, body);
  }

  @Post("password")
  @UseGuards(JwtAuthGuard)
  changePassword(
    @CurrentUser() user: { id: string },
    @Body() body: { current?: string; next?: string }
  ) {
    return this.authService.changePassword(user.id, body.current || "", body.next || "");
  }

  @Post("forgot-password")
  forgotPassword(@Body() body: { email?: string }) {
    return this.authService.forgotPassword(body.email || "");
  }

  @Get("reset/:token")
  peekReset(@Param("token") token: string) {
    return this.authService.peekReset(token);
  }

  @Post("reset-password")
  resetPassword(@Body() body: { token?: string; password?: string }) {
    return this.authService.resetPassword(body.token || "", body.password || "");
  }
}
