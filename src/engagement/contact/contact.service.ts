import { BadRequestException, Injectable } from "@nestjs/common";
import { ContactRepository } from "./contact.repository";

@Injectable()
export class ContactService {
  constructor(private readonly contactRepository: ContactRepository) {}

  async send(name: string, email: string, message: string) {
    if (!name || !email || !message) throw new BadRequestException("All fields are required");
    await this.contactRepository.create(name, email, message);
    return { ok: true, message: "Noted. We’ll write back from this demo inbox." };
  }
}
