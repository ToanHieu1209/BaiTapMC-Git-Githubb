import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { existsSync, unlinkSync } from "fs";
import { Prisma } from "@/prisma/client";
import { getOffsetPagination } from "@/common/utils/pagination.util";
import { PrismaService } from "@/database/prisma.service";
import { CreateBrandDto } from "./dto/create-brand.dto";
import { QueryBrandDto } from "./dto/query-brand.dto";
import { UpdateBrandDto } from "./dto/update-brand.dto";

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
export class BrandService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ page = 1, limit = 10, search }: QueryBrandDto) {
    const { take, skip } = getOffsetPagination(page, limit);

    const where: Prisma.BrandWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const [brands, total] = await Promise.all([
      this.prisma.brand.findMany({
        where,
        skip,
        take,
        orderBy: { name: "asc" },
      }),
      this.prisma.brand.count({ where }),
    ]);

    return { brands, total, page, limit };
  }

  async findById(id: string) {
    const brand = await this.prisma.brand.findUnique({ where: { id } });
    if (!brand) throw new NotFoundException("Thương hiệu không tồn tại");
    return brand;
  }

  async create(dto: CreateBrandDto, file?: Express.Multer.File) {
    const existing = await this.prisma.brand.findUnique({
      where: { name: dto.name },
    });
    if (existing) throw new ConflictException("Tên thương hiệu đã tồn tại");

    const logoUrl = file ? `/uploads/${file.filename}` : dto.logoUrl;

    return this.prisma.brand.create({
      data: { name: dto.name, description: dto.description, logoUrl },
    });
  }

  async update(id: string, dto: UpdateBrandDto, file?: Express.Multer.File) {
    const brand = await this.findById(id);

    if (dto.name) {
      const existing = await this.prisma.brand.findUnique({
        where: { name: dto.name },
      });
      if (existing && existing.id !== id)
        throw new ConflictException("Tên thương hiệu đã tồn tại");
    }

    let logoUrl: string | null | undefined = brand.logoUrl;
    if (file) {
      if (brand.logoUrl?.startsWith("/uploads/")) {
        deleteUploadedFile(brand.logoUrl);
      }
      logoUrl = `/uploads/${file.filename}`;
    }

    return this.prisma.brand.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        logoUrl,
      },
    });
  }

  async remove(id: string) {
    const brand = await this.findById(id);
    if (brand.logoUrl?.startsWith("/uploads/")) {
      deleteUploadedFile(brand.logoUrl);
    }
    await this.prisma.brand.delete({ where: { id } });
    return { message: "Xóa thương hiệu thành công" };
  }
}
