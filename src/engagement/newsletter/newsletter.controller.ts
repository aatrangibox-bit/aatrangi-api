import { Body, Controller, Post } from "@nestjs/common";
import { NewsletterService } from "./newsletter.service";

@Controller()
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Post("newsletter")
  subscribe(@Body() body: { email?: string }) {
    return this.newsletterService.subscribe(body.email || "");
  }
}
