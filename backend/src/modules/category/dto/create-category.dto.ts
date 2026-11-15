import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from "class-validator";

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @ApiProperty({ example: "Laptop Gaming" })
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @ApiPropertyOptional({ example: "Laptop dành cho game thủ" })
  description?: string;

  @IsOptional()
  @IsUUID()
  @ApiPropertyOptional({ description: "ID danh mục cha (để tạo danh mục con)" })
  parentId?: string;
}
