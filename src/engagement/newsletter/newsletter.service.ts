import { BadRequestException, Injectable } from "@nestjs/common";
import { NewsletterRepository } from "./newsletter.repository";

@Injectable()
export class NewsletterService {
  constructor(private readonly newsletterRepository: NewsletterRepository) {}

  async subscribe(emailRaw: string) {
    const email = String(emailRaw || "").trim().toLowerCase();
    if (!email.includes("@")) throw new BadRequestException("Enter a valid email");
    await this.newsletterRepository.upsertEmail(email);
    return { ok: true, message: "You’re in. Weirdly good emails incoming." };
  }
}
