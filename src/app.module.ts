import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./prisma/prisma.module";
import { CatalogModule } from "./catalog/catalog.module";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";
import { OrdersModule } from "./orders/orders.module";
import { HealthModule } from "./health/health.module";
import { EngagementModule } from "./engagement/engagement.module";
import { OptionalJwtGuard } from "./common/guards/optional-jwt.guard";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    CatalogModule,
    UsersModule,
    AuthModule,
    OrdersModule,
    HealthModule,
    EngagementModule
  ],
  providers: [{ provide: APP_GUARD, useClass: OptionalJwtGuard }]
})
export class AppModule {}
