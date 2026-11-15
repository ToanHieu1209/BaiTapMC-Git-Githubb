import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from "@nestjs/common";
import { randomBytes } from "crypto";
import { JwtService } from "@nestjs/jwt";
import { comparePassword, hashPassword } from "@/common/utils/hash.util";
import { PrismaService } from "@/database/prisma.service";
import { ForgotPasswordDto } from "./dto/forgot-password.dto";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);
  private defaultRoleId: string;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  private generateAccessToken(userId: string): string {
    return this.jwtService.sign({ id: userId });
  }

  async onModuleInit() {
    try {
      this.logger.log("Initializing AuthService...");
      const defaultRole = await this.prisma.role.findUnique({
        where: { name: "user" },
      });

      if (!defaultRole) {
        this.logger.error(
          "Default role user not found in the database. Please run seed script: pnpm run seed:dev",
        );
        throw new Error("Default role user not found in the database");
      }

      this.defaultRoleId = defaultRole.id;
      this.logger.log("AuthService initialized successfully");
    } catch (error) {
      this.logger.error("Failed to initialize AuthService", error);
      throw error;
    }
  }

  async register({ email, password, ...rest }: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException("Email đã được đăng ký");
    }

    const role = await this.prisma.role.findUnique({ where: { name: "user" } });
    if (!role) {
      throw new ConflictException("Vai trò mặc định không tồn tại");
    }

    const hashedPassword = hashPassword(password);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        roleId: role.id,
        avatar: `https://api.dicebear.com/9.x/identicon/svg?seed=${encodeURIComponent(email)}&background=%23ffffff`,
        ...rest,
      },
    });

    return {
      message: "Đăng ký thành công",
      user: { id: user.id, email: user.email },
    };
  }

  async login({ email, password }: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
    if (!user) throw new ConflictException("Email hoặc mật khẩu không đúng");
    if (!user.isActive)
      throw new UnauthorizedException("Tài khoản của bạn đã bị khóa");

    const isPasswordValid = comparePassword(password, user.password);
    if (!isPasswordValid)
      throw new ConflictException("Email hoặc mật khẩu không đúng");

    const accessToken = this.generateAccessToken(user.id);
    return {
      message: "Đăng nhập thành công",
      accessToken,
      user: { id: user.id, email: user.email, role: { name: user.role.name } },
    };
  }

  async forgotPassword({ email }: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    // Không tiết lộ email có tồn tại hay không để tránh user enumeration
    if (!user) {
      return {
        message: "Nếu email tồn tại, token đặt lại mật khẩu sẽ được trả về",
        resetToken: null,
      };
    }

    const resetToken = randomBytes(32).toString("hex");
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 giờ

    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry },
    });

    // Trong môi trường thực, token sẽ được gửi qua email
    // Ở đây trả thẳng về response để tiện demo
    return {
      message: "Token đặt lại mật khẩu đã được tạo (demo: trả về trực tiếp)",
      resetToken,
      expiresAt: resetTokenExpiry,
    };
  }

  async resetPassword({ token, newPassword }: ResetPasswordDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    });

    if (!user)
      throw new BadRequestException("Token không hợp lệ hoặc đã hết hạn");

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashPassword(newPassword),
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return { message: "Đặt lại mật khẩu thành công" };
  }
}
