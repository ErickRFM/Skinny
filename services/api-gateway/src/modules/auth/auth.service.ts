import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { LoginDto, RegisterDto } from './dto';
import { Session } from './schemas/session.schema';
import { User } from './schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly users: Model<User>,
    @InjectModel(Session.name) private readonly sessions: Model<Session>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.users.exists({ email: dto.email.toLowerCase() });
    if (existing) throw new ConflictException('Email already registered');
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.users.create({ email: dto.email, displayName: dto.displayName, passwordHash });
    return this.issueTokens(String(user._id), user.email, dto.displayName);
  }

  async login(dto: LoginDto, ipAddress?: string, userAgent?: string) {
    const user = await this.users.findOne({ email: dto.email.toLowerCase() });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const tokens = await this.issueTokens(String(user._id), user.email, user.displayName);
    await this.sessions.create({
      userId: user._id,
      refreshTokenHash: await bcrypt.hash(tokens.refreshToken, 12),
      deviceFingerprint: dto.deviceFingerprint,
      ipAddress,
      userAgent
    });
    return tokens;
  }

  private async issueTokens(sub: string, email: string, displayName: string) {
    const payload = { sub, email, displayName };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(payload, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.config.get<string>('JWT_ACCESS_TTL', '15m')
      }),
      this.jwt.signAsync(payload, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get<string>('JWT_REFRESH_TTL', '30d')
      })
    ]);
    return { accessToken, refreshToken, tokenType: 'Bearer' };
  }
}
