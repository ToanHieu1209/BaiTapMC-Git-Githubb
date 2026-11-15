import { ApiProperty } from "@nestjs/swagger";
import { OrderStatus } from "@/prisma/client";
import { IsEnum } from "class-validator";

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  @ApiProperty({ enum: OrderStatus, example: OrderStatus.APPROVED })
  status: OrderStatus;
}
