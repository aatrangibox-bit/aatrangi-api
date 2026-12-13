import { Injectable } from "@nestjs/common";
import { UsersRepository } from "./users.repository";

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  findByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  findById(id: string) {
    return this.usersRepository.findById(id);
  }

  createGuest(name: string, email: string, phone?: string | null) {
    return this.usersRepository.create({ name, email, phone: phone || null });
  }

  createWithPassword(name: string, email: string, passwordHash: string) {
    return this.usersRepository.create({ name, email, passwordHash });
  }

  attachPassword(email: string, name: string, passwordHash: string) {
    return this.usersRepository.updateByEmail(email, { name, passwordHash });
  }

  updateProfile(id: string, data: { name?: string; email?: string; phone?: string | null; passwordHash?: string }) {
    return this.usersRepository.updateById(id, data);
  }
}
