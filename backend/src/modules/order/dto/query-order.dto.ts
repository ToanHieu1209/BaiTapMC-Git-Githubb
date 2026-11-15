import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { OrderStatus } from "@/prisma/client";
import { OffsetPaginationQueryDto } from "@/common/dto/offset-pagination-query.dto";

export class QueryOrderDto extends OffsetPaginationQueryDto {
  @IsOptional()
  @IsEnum(OrderStatus)
  @ApiPropertyOptional({ enum: OrderStatus })
  status?: OrderStatus;
}
