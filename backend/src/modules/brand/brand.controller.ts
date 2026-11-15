import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { existsSync, mkdirSync } from "fs";
import { extname, join } from "path";
import { randomUUID } from "crypto";
import { Public } from "@/common/decorators/public.decorator";
import { Roles } from "@/common/decorators/roles.decorator";
import { BrandService } from "./brand.service";
import { CreateBrandDto } from "./dto/create-brand.dto";
import { QueryBrandDto } from "./dto/query-brand.dto";
import { UpdateBrandDto } from "./dto/update-brand.dto";

@Controller("api/brands")
@ApiTags("brands")
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  private static getUploadDir() {
    const uploadDir = join(process.cwd(), "uploads");
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }
    return uploadDir;
  }

  private static logoUploadInterceptor() {
    return FileInterceptor("logo", {
      storage: diskStorage({
        destination: BrandController.getUploadDir(),
        filename: (_req, file, callback) => {
          callback(null, `${randomUUID()}${extname(file.originalname)}`);
        },
      }),
    });
  }

  @Get()
  @Public()
  findAll(@Query() query: QueryBrandDto) {
    return this.brandService.findAll(query);
  }

  @Get(":id")
  @Public()
  findById(@Param("id") id: string) {
    return this.brandService.findById(id);
  }

  @Post()
  @Roles("admin")
  @ApiBearerAuth()
  @UseInterceptors(BrandController.logoUploadInterceptor())
  create(
    @Body() dto: CreateBrandDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.brandService.create(dto, file);
  }

  @Patch(":id")
  @Roles("admin")
  @ApiBearerAuth()
  @UseInterceptors(BrandController.logoUploadInterceptor())
  update(
    @Param("id") id: string,
    @Body() dto: UpdateBrandDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.brandService.update(id, dto, file);
  }

  @Delete(":id")
  @Roles("admin")
  @ApiBearerAuth()
  remove(@Param("id") id: string) {
    return this.brandService.remove(id);
  }
}
