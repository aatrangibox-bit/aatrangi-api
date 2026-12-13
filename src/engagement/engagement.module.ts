import { Module } from "@nestjs/common";
import { NewsletterModule } from "./newsletter/newsletter.module";
import { ContactModule } from "./contact/contact.module";

@Module({
  imports: [NewsletterModule, ContactModule]
})
export class EngagementModule {}
