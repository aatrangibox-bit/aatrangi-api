import { Body, Controller, Post } from "@nestjs/common";
import { ContactService } from "./contact.service";

@Controller()
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post("contact")
  send(@Body() body: { name?: string; email?: string; message?: string }) {
    return this.contactService.send(body.name || "", body.email || "", body.message || "");
  }
}
