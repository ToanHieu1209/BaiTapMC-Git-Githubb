import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { existsSync, unlinkSync } from "fs";
import { Prisma } from "@/prisma/client";
import { comparePassword, hashPassword } from "@/common/utils/hash.util";
import { getOffsetPagination } from "@/common/utils/pagination.util";
import { PrismaService } from "@/database/prisma.service";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { QueryUserDto } from "./dto/query-user.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";

function getUploadFilePath(fileUrl: string) {
  const fileName = fileUrl.startsWith("/uploads/")
    ? fileUrl.slice("/uploads/".length)
    : fileUrl.replace(/^\//, "");
  return `uploads/${fileName}`;
}

function deleteUploadedFile(fileUrl: string) {
  const filePath = getUploadFilePath(fileUrl);
  if (existsSync(filePath)) {
    unlinkSync(filePath);
  }
}

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        phone: true,
        address: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        role: { select: { id: true, name: true } },
      },
    });

    if (!user) throw new NotFoundException("User không tồn tại");
    return user;
  }

  async findAll({ page = 1, limit = 10, search }: QueryUserDto) {
    const { take, skip } = getOffsetPagination(page, limit);

    const where: Prisma.UserWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          avatar: true,
          phone: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          role: { select: { id: true, name: true } },
        },
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        phone: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        role: { select: { id: true, name: true } },
      },
    });

    if (!user)
      throw new NotFoundException(`Người dùng với ID ${id} không tồn tại`);
    return user;
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
    file?: Express.Multer.File,
  ) {
    const user = await this.getProfile(userId);

    let avatar = user.avatar;
    if (file) {
      if (user.avatar?.startsWith("/uploads/")) {
        deleteUploadedFile(user.avatar);
      }
      avatar = `/uploads/${file.filename}`;
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { ...dto, ...(file ? { avatar } : {}) },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        phone: true,
        address: true,
        updatedAt: true,
      },
    });
  }

  async changePassword(
    userId: string,
    { currentPassword, newPassword }: ChangePasswordDto,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("User không tồn tại");

    if (!comparePassword(currentPassword, user.password))
      throw new BadRequestException("Mật khẩu hiện tại không đúng");

    if (currentPassword === newPassword)
      throw new BadRequestException("Mật khẩu mới phải khác mật khẩu hiện tại");

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashPassword(newPassword) },
    });

    return { message: "Đổi mật khẩu thành công" };
  }

  async toggleLock(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user)
      throw new NotFoundException(`Người dùng với ID ${id} không tồn tại`);

    const updated = await this.prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
      select: { id: true, email: true, isActive: true },
    });

    return {
      message: updated.isActive
        ? "Tài khoản đã được mở khóa"
        : "Tài khoản đã bị khóa",
      user: updated,
    };
  }
}
