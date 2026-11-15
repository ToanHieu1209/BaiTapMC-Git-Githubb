import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class ChangePasswordDto {
  @IsString()
  @ApiProperty({ example: "OldPassword123" })
  currentPassword: string;

  @IsString()
  @MinLength(8)
  @ApiProperty({ example: "NewPassword123" })
  newPassword: string;
}
