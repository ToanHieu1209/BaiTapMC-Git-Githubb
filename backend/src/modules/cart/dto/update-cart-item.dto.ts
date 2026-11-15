import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, Min } from "class-validator";

export class UpdateCartItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty({ example: 2, minimum: 1 })
  quantity: number;
}
