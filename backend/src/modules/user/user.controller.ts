import {
  Controller,
  Get,
  Param,
  Query,
  Patch,
  Body,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { existsSync, mkdirSync } from "fs";
import { extname, join } from "path";
import { randomUUID } from "crypto";
import { Roles } from "@/common/decorators/roles.decorator";
import { QueryUserDto } from "./dto/query-user.dto";
import { UserService } from "./user.service";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { AuthUser } from "@/common/types/auth-user.type";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";

@Controller("api/users")
@ApiTags("users")
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  private static getUploadDir() {
    const uploadDir = join(process.cwd(), "uploads");
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }
    return uploadDir;
  }

  private static avatarUploadInterceptor() {
    return FileInterceptor("avatar", {
      storage: diskStorage({
        destination: UserController.getUploadDir(),
        filename: (_req, file, callback) => {
          callback(null, `${randomUUID()}${extname(file.originalname)}`);
        },
      }),
    });
  }

  @Get("profile")
  getProfile(@CurrentUser() { id }: AuthUser) {
    return this.userService.getProfile(id);
  }

  @Patch("profile")
  @UseInterceptors(UserController.avatarUploadInterceptor())
  updateProfile(
    @CurrentUser() { id }: AuthUser,
    @Body() dto: UpdateProfileDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.userService.updateProfile(id, dto, file);
  }

  @Patch("change-password")
  changePassword(
    @CurrentUser() { id }: AuthUser,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.userService.changePassword(id, dto);
  }

  @Get()
  @Roles("admin")
  findAll(@Query() query: QueryUserDto) {
    return this.userService.findAll(query);
  }

  @Get(":id")
  @Roles("admin")
  findById(@Param("id") id: string) {
    return this.userService.findById(id);
  }

  @Patch(":id/toggle-lock")
  @Roles("admin")
  toggleLock(@Param("id") id: string) {
    return this.userService.toggleLock(id);
  }
}
