import { Module } from "@nestjs/common";
import { NewsletterController } from "./newsletter.controller";
import { NewsletterService } from "./newsletter.service";
import { NewsletterRepository } from "./newsletter.repository";

@Module({
  controllers: [NewsletterController],
  providers: [NewsletterService, NewsletterRepository]
})
export class NewsletterModule {}
