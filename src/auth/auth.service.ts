import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { createHash, randomBytes } from "crypto";
import * as bcrypt from "bcryptjs";
import { UsersService } from "../users/users.service";
import { AuthRepository } from "./auth.repository";
import { MailService } from "./mail.service";
import { publicUser } from "../common/mappers";

const RESET_OK = "If that door has a key, a letter is on its way.";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly authRepository: AuthRepository,
    private readonly mailService: MailService
  ) {}

  async register(nameRaw: string, emailRaw: string, password: string) {
    const name = String(nameRaw || "").trim();
    const email = String(emailRaw || "").trim().toLowerCase();
    if (!name || !email.includes("@") || String(password || "").length < 6) {
      throw new BadRequestException("Name, valid email and a 6+ character password are required");
    }
    const existing = await this.usersService.findByEmail(email);
    const hash = await bcrypt.hash(password, 10);
    const user = existing
      ? existing.passwordHash
        ? null
        : await this.usersService.attachPassword(email, name, hash)
      : await this.usersService.createWithPassword(name, email, hash);
    if (!user) throw new ConflictException("An account with this email already exists");
    return { ok: true, token: this.authRepository.sign(user), user: publicUser(user) };
  }

  async login(emailRaw: string, password: string) {
    const email = String(emailRaw || "").trim().toLowerCase();
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException("Email or password is not right");
    }
    return { ok: true, token: this.authRepository.sign(user), user: publicUser(user) };
  }

  async me(id: string) {
    const user = await this.usersService.findById(id);
    if (!user) throw new UnauthorizedException("Please sign in");
    return { user: publicUser(user) };
  }

  async updateProfile(id: string, body: { name?: string; email?: string; phone?: string }) {
    const user = await this.usersService.findById(id);
    if (!user) throw new UnauthorizedException("Please sign in");
    const name = String(body.name ?? user.name).trim();
    const email = String(body.email ?? user.email).trim().toLowerCase();
    const phone = body.phone == null ? user.phone : String(body.phone).trim() || null;
    if (!name || !email.includes("@")) {
      throw new BadRequestException("We still need a name and a proper email.");
    }
    if (email !== user.email) {
      const taken = await this.usersService.findByEmail(email);
      if (taken) throw new ConflictException("That email already has a seat in this house.");
    }
    const next = await this.usersService.updateProfile(id, { name, email, phone });
    return { ok: true, user: publicUser(next) };
  }

  async changePassword(id: string, current: string, next: string) {
    const user = await this.usersService.findById(id);
    if (!user || !user.passwordHash) throw new UnauthorizedException("Please sign in");
    if (!(await bcrypt.compare(current, user.passwordHash))) {
      throw new UnauthorizedException("The current key does not match the lock.");
    }
    if (String(next || "").length < 6) {
      throw new BadRequestException("Six characters at least. House rules.");
    }
    const passwordHash = await bcrypt.hash(next, 10);
    await this.usersService.updateProfile(id, { passwordHash });
    return { ok: true, message: "The house key has been changed." };
  }

  async forgotPassword(emailRaw: string) {
    const email = String(emailRaw || "").trim().toLowerCase();
    if (!email.includes("@") || !email.includes(".")) {
      throw new BadRequestException("That email looks a little unfinished.");
    }
    const user = await this.usersService.findByEmail(email);
    if (user?.passwordHash) {
      const token = randomBytes(32).toString("hex");
      await this.authRepository.closeOpenResets(user.id);
      await this.authRepository.createReset(user.id, hashToken(token), new Date(Date.now() + 60 * 60 * 1000));
      try {
        await this.mailService.sendResetLetter({
          to: user.email,
          name: user.name,
          resetUrl: this.mailService.resetUrl(token)
        });
      } catch {
        throw new BadRequestException("The postman could not leave the letter. Try again.");
      }
    }
    return { ok: true, message: RESET_OK };
  }

  async peekReset(tokenRaw: string) {
    const row = await this.openReset(tokenRaw);
    return { ok: true, emailHint: maskEmail(row.user.email) };
  }

  async resetPassword(tokenRaw: string, password: string) {
    if (String(password || "").length < 6) {
      throw new BadRequestException("Six characters at least. House rules.");
    }
    const row = await this.openReset(tokenRaw);
    const passwordHash = await bcrypt.hash(password, 10);
    await this.usersService.updateProfile(row.userId, { passwordHash });
    await this.authRepository.closeOpenResets(row.userId);
    return { ok: true, message: "A new key is on the lock. Come in." };
  }

  private async openReset(tokenRaw: string) {
    const token = String(tokenRaw || "").trim();
    if (!token) throw new BadRequestException("This letter is missing its seal.");
    const row = await this.authRepository.findOpenReset(hashToken(token));
    if (!row?.user) throw new BadRequestException("This letter has gone stale. Ask for another.");
    return row;
  }
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!domain) return "a house inbox";
  const shown = local.slice(0, 1) || "*";
  return `${shown}•••@${domain}`;
}
