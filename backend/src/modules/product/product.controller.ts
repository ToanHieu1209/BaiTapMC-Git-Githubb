import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FilesInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { existsSync, mkdirSync } from "fs";
import { extname, join } from "path";
import { randomUUID } from "crypto";
import { Public } from "@/common/decorators/public.decorator";
import { Roles } from "@/common/decorators/roles.decorator";
import { CreateProductDto } from "./dto/create-product.dto";
import { QueryProductDto } from "./dto/query-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { ProductService } from "./product.service";

@Controller("api/products")
@ApiTags("products")
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  private static getUploadDir() {
    const uploadDir = join(process.cwd(), "uploads");
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }
    return uploadDir;
  }

  private static imageUploadInterceptor() {
    return FilesInterceptor("images", 10, {
      storage: diskStorage({
        destination: ProductController.getUploadDir(),
        filename: (_req, file, callback) => {
          callback(null, `${randomUUID()}${extname(file.originalname)}`);
        },
      }),
    });
  }

  @Get()
  @Public()
  findAll(@Query() query: QueryProductDto) {
    return this.productService.findAll(query);
  }

  @Get("by-slug/:slug")
  @Public()
  findBySlug(@Param("slug") slug: string) {
    return this.productService.findBySlug(slug);
  }

  @Get(":id")
  @Public()
  findById(@Param("id") id: string) {
    return this.productService.findById(id);
  }

  @Post()
  @Roles("admin")
  @ApiBearerAuth()
  @UseInterceptors(ProductController.imageUploadInterceptor())
  create(
    @Body() dto: CreateProductDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.productService.create(dto, files ?? []);
  }

  @Patch(":id")
  @Roles("admin")
  @ApiBearerAuth()
  @UseInterceptors(ProductController.imageUploadInterceptor())
  update(
    @Param("id") id: string,
    @Body() dto: UpdateProductDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.productService.update(id, dto, files ?? []);
  }

  @Delete(":id")
  @Roles("admin")
  @ApiBearerAuth()
  remove(@Param("id") id: string) {
    return this.productService.remove(id);
  }
}
