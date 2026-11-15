import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsUUID } from "class-validator";
import { PaymentMethod } from "@/prisma/client";

export class CreatePaymentDto {
  @IsUUID()
  @ApiProperty()
  orderId: string;

  @IsEnum(PaymentMethod)
  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.COD })
  method: PaymentMethod;
}
