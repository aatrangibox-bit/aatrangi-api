import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ApiExceptionFilter } from "./common/filters/api-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix("api");
  app.enableCors({
    origin: (process.env.FRONTEND_ORIGIN || "http://localhost:3000,http://localhost:3001").split(",")
  });
  app.useGlobalFilters(new ApiExceptionFilter());
  const port = Number(process.env.PORT) || 4000;
  await app.listen(port);
  console.log(`Aatrangi API on http://localhost:${port}`);
}

bootstrap();
