import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsUUID, Min } from "class-validator";

export class AddCartItemDto {
  @IsUUID()
  @ApiProperty()
  productId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 1, minimum: 1 })
  quantity: number;
}
