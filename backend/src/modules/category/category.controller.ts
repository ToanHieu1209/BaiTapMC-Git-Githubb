import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { Public } from "@/common/decorators/public.decorator";
import { Roles } from "@/common/decorators/roles.decorator";
import { CategoryService } from "./category.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@Controller("api/categories")
@ApiTags("categories")
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: "Lấy danh sách danh mục dạng cây (tree)" })
  @ApiQuery({
    name: "flat",
    required: false,
    type: Boolean,
    description: "Trả về danh sách phẳng nếu true",
  })
  findAll(@Query("flat") flat?: string) {
    if (flat === "true") return this.categoryService.findFlat();
    return this.categoryService.findAll();
  }

  @Get(":id")
  @Public()
  findById(@Param("id") id: string) {
    return this.categoryService.findById(id);
  }

  @Post()
  @Roles("admin")
  @ApiBearerAuth()
  create(@Body() dto: CreateCategoryDto) {
    return this.categoryService.create(dto);
  }

  @Patch(":id")
  @Roles("admin")
  @ApiBearerAuth()
  update(@Param("id") id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoryService.update(id, dto);
  }

  @Delete(":id")
  @Roles("admin")
  @ApiBearerAuth()
  remove(@Param("id") id: string) {
    return this.categoryService.remove(id);
  }
}
