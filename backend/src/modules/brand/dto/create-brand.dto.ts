import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateBrandDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @ApiProperty({ example: "Dell" })
  name: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @ApiPropertyOptional({ example: "Thương hiệu máy tính Dell của Mỹ" })
  description?: string;
}
