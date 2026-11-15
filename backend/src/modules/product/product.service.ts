import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { existsSync, unlinkSync } from "fs";
import { Prisma } from "@/prisma/client";
import { getOffsetPagination } from "@/common/utils/pagination.util";
import { PrismaService } from "@/database/prisma.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { QueryProductDto } from "./dto/query-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";

function generateSlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

const productSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  stock: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  brand: { select: { id: true, name: true, logoUrl: true } },
  category: { select: { id: true, name: true } },
  images: {
    select: { id: true, url: true, isPrimary: true },
    orderBy: { isPrimary: "desc" as const },
  },
};

function getUploadedImageUrls(files: Express.Multer.File[]) {
  return files.map((file) => {
    const fileName = file.filename;
    return {
      url: `/uploads/${fileName}`,
    };
  });
}

function parseJsonArray(value: unknown): string[] {
  if (typeof value !== "string" || value.trim() === "") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function getUpdateData(dto: UpdateProductDto) {
  const {
    brandId,
    categoryId,
    existingImageUrls,
    primaryImageUrl,
    primaryImageUploadIndex,
    ...rest
  } = dto as UpdateProductDto & {
    brandId?: string;
    categoryId?: string;
    existingImageUrls?: string;
    primaryImageUrl?: string;
    primaryImageUploadIndex?: string;
  };

  return {
    ...rest,
    ...(brandId ? { brand: { connect: { id: brandId } } } : {}),
    ...(categoryId ? { category: { connect: { id: categoryId } } } : {}),
  };
}

function getCreateData(dto: CreateProductDto) {
  const {
    brandId,
    categoryId,
    existingImageUrls: _existingImageUrls,
    primaryImageUrl: _primaryImageUrl,
    primaryImageUploadIndex: _primaryImageUploadIndex,
    ...rest
  } = dto as CreateProductDto & {
    existingImageUrls?: string;
    primaryImageUrl?: string;
    primaryImageUploadIndex?: string;
  };

  return {
    ...rest,
    brand: { connect: { id: brandId } },
    category: { connect: { id: categoryId } },
  };
}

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
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({
    page = 1,
    limit = 10,
    search,
    brandId,
    categoryId,
    minPrice,
    maxPrice,
    isActive,
  }: QueryProductDto) {
    const { take, skip } = getOffsetPagination(page, limit);

    const where: Prisma.ProductWhereInput = {
      isActive: isActive ?? true,
      ...(brandId && { brandId }),
      ...(categoryId && { categoryId }),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? { price: { gte: minPrice, lte: maxPrice } }
        : {}),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        select: productSelect,
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { products, total, page, limit };
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: productSelect,
    });
    if (!product) throw new NotFoundException("Sản phẩm không tồn tại");
    return product;
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      select: productSelect,
    });
    if (!product) throw new NotFoundException("Sản phẩm không tồn tại");
    return product;
  }

  async create(dto: CreateProductDto, files: Express.Multer.File[] = []) {
    const slug = generateSlug(dto.name);

    const existing = await this.prisma.product.findUnique({ where: { slug } });
    if (existing)
      throw new ConflictException("Sản phẩm với tên này đã tồn tại");

    const uploadedImages = getUploadedImageUrls(files);

    return this.prisma.product.create({
      data: {
        ...getCreateData(dto),
        slug,
        ...(uploadedImages.length > 0
          ? {
              images: {
                create: uploadedImages.map((image, index) => ({
                  url: image.url,
                  isPrimary: index === 0,
                })),
              },
            }
          : {}),
      },
      select: productSelect,
    });
  }

  async update(
    id: string,
    dto: UpdateProductDto,
    files: Express.Multer.File[] = [],
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        images: { select: { id: true, url: true } },
      },
    });
    if (!product) throw new NotFoundException("Sản phẩm không tồn tại");

    let slug = product.slug;
    if (dto.name && dto.name !== product.name) {
      slug = generateSlug(dto.name);
      const existing = await this.prisma.product.findUnique({
        where: { slug },
      });
      if (existing && existing.id !== id)
        throw new ConflictException("Sản phẩm với tên này đã tồn tại");
    }

    const existingImageUrlsRaw = (dto as Record<string, unknown>)
      .existingImageUrls;
    const isImageManagementRequest =
      existingImageUrlsRaw !== undefined || files.length > 0;

    const existingImageUrls = parseJsonArray(existingImageUrlsRaw);
    const primaryImageUrl = (dto as Record<string, unknown>).primaryImageUrl;
    const primaryImageUploadIndexRaw = (dto as Record<string, unknown>)
      .primaryImageUploadIndex;
    const primaryImageUploadIndex =
      typeof primaryImageUploadIndexRaw === "string" &&
      primaryImageUploadIndexRaw !== ""
        ? Number(primaryImageUploadIndexRaw)
        : undefined;

    const uploadedImages = files.length > 0 ? getUploadedImageUrls(files) : [];
    const uploadedPrimaryUrl =
      primaryImageUploadIndex !== undefined &&
      Number.isInteger(primaryImageUploadIndex) &&
      primaryImageUploadIndex >= 0
        ? uploadedImages[primaryImageUploadIndex]?.url
        : undefined;
    const nextPrimaryUrl =
      uploadedPrimaryUrl ??
      (typeof primaryImageUrl === "string" ? primaryImageUrl : undefined);

    const imagesToDelete = isImageManagementRequest
      ? product.images.filter((image) => !existingImageUrls.includes(image.url))
      : [];

    const retainedImages = isImageManagementRequest
      ? product.images.filter((image) => existingImageUrls.includes(image.url))
      : [];
    const retainedPrimaryId = nextPrimaryUrl
      ? retainedImages.find((image) => image.url === nextPrimaryUrl)?.id
      : undefined;

    const newPrimaryUrl = uploadedPrimaryUrl;

    await this.prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...getUpdateData(dto),
          slug,
        },
      });

      if (imagesToDelete.length > 0) {
        imagesToDelete.forEach((image) => deleteUploadedFile(image.url));
        await tx.productImage.deleteMany({
          where: { id: { in: imagesToDelete.map((image) => image.id) } },
        });
      }

      if (retainedImages.length > 0) {
        await tx.productImage.updateMany({
          where: { id: { in: retainedImages.map((image) => image.id) } },
          data: { isPrimary: false },
        });
      }

      if (uploadedImages.length > 0) {
        await tx.productImage.createMany({
          data: uploadedImages.map((image) => ({
            productId: id,
            url: image.url,
            isPrimary: false,
          })),
        });
      }

      if (retainedPrimaryId) {
        await tx.productImage.update({
          where: { id: retainedPrimaryId },
          data: { isPrimary: true },
        });
      } else if (newPrimaryUrl) {
        await tx.productImage.updateMany({
          where: { productId: id, url: newPrimaryUrl },
          data: { isPrimary: true },
        });
      } else if (uploadedImages.length > 0 || retainedImages.length > 0) {
        const firstImageUrl = uploadedImages[0]?.url ?? retainedImages[0]?.url;
        if (firstImageUrl) {
          await tx.productImage.updateMany({
            where: { productId: id, url: firstImageUrl },
            data: { isPrimary: true },
          });
        }
      }
    });

    const updatedProduct = await this.prisma.product.findUnique({
      where: { id },
      select: productSelect,
    });

    if (!updatedProduct) throw new NotFoundException("Sản phẩm không tồn tại");

    return updatedProduct;
  }

  async remove(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: { id: true, images: { select: { url: true } } },
    });
    if (!product) throw new NotFoundException("Sản phẩm không tồn tại");

    product.images.forEach((image) => deleteUploadedFile(image.url));

    await this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
    return { message: "Xóa sản phẩm thành công" };
  }
}
