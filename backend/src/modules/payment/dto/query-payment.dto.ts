import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsOptional } from "class-validator";
import { PaymentStatus } from "@/prisma/client";
import { OffsetPaginationQueryDto } from "@/common/dto/offset-pagination-query.dto";

export class QueryPaymentDto extends OffsetPaginationQueryDto {
  @IsOptional()
  @IsEnum(PaymentStatus)
  @ApiPropertyOptional({ enum: PaymentStatus })
  status?: PaymentStatus;
}
