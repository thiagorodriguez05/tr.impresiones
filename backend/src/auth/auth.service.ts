import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { User } from '../users/user.schema';


@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
    @InjectModel(User.name) private readonly userModel: Model<User>,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const adminEmail = this.config.getOrThrow<string>('ADMIN_EMAIL').toLowerCase();

    // El email del admin no puede registrarse como cliente
    if (email === adminEmail) {
      throw new ConflictException('Ya existe una cuenta con ese email');
    }

    const exists = await this.userModel.exists({ email });
    if (exists) {
      throw new ConflictException('Ya existe una cuenta con ese email');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      name: dto.name.trim(),
      email,
      passwordHash,
    });

    return this.buildSession(String(user._id), user.role, user.name, user.email);
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const adminEmail = this.config.getOrThrow<string>('ADMIN_EMAIL').toLowerCase();
    const adminHash = this.config.getOrThrow<string>('ADMIN_PASSWORD_HASH');

    // Admin: credenciales en .env
    if (email === adminEmail) {
      const ok = await bcrypt.compare(dto.password, adminHash);
      if (!ok) {
        throw new UnauthorizedException('Email o contraseña incorrectos');
      }
      return this.buildSession('admin', 'admin', 'Admin', adminEmail);
    }

    // Cliente: cuenta guardada en MongoDB
    const user = await this.userModel.findOne({ email });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      // Mismo mensaje para email y contraseña, así no se sabe cuál falló
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    return this.buildSession(String(user._id), user.role, user.name, user.email);
  }

  private async buildSession(
    sub: string,
    role: string,
    name: string,
    email: string,
  ) {
    const accessToken = await this.jwt.signAsync({ sub, role });
    return { accessToken, user: { id: sub, name, email, role } };
  }
}