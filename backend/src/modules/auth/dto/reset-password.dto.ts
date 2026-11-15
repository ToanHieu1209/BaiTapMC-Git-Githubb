import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class ResetPasswordDto {
  @IsString()
  @ApiProperty({ description: "Token nhận được từ forgot-password" })
  token: string;

  @IsString()
  @MinLength(8)
  @ApiProperty({ example: "NewPassword123" })
  newPassword: string;
}
