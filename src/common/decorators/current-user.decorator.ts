import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export type AuthPayload = { id: string; email: string };

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthPayload | undefined => {
  return ctx.switchToHttp().getRequest().user;
});
