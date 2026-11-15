import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from "class-validator";

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  @ApiProperty({ example: "ASUS ROG Strix G16 2024" })
  name: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: "Laptop gaming mạnh mẽ..." })
  description?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @ApiProperty({ example: 45990000 })
  price: number;

  @IsNumber()
  @Min(0)
  @ApiProperty({ example: 15 })
  stock: number;

  @IsUUID()
  @ApiProperty()
  brandId: string;

  @IsUUID()
  @ApiProperty()
  categoryId: string;
}
